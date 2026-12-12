import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { literal, Op, type WhereOptions } from 'sequelize';
import type { AccessContext } from '../access/policy.js';
import { policy } from '../access/project-policy.js';
import { today } from '../common/dates.js';
import { contains } from '../common/search.js';
import { Group } from '../groups/groups.model.js';
import { User } from '../users/users.model.js';
import type { PaymentsQueryDto } from './dto/payments-query.dto.js';
import type { SavePaymentDto } from './dto/save-payment.dto.js';
import { buildCells, dateMonthIndex } from './payment-cells.js';
import { Payment } from './payments.model.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment) private paymentRepository: typeof Payment,
    @InjectModel(User) private userRepository: typeof User,
    @InjectModel(Group) private groupRepository: typeof Group,
  ) {}

  // A row of 12 months for every student
  async getRows(query: PaymentsQueryDto, access: AccessContext) {
    const studentId = this.studentFor(query.student_id, access);
    const where: WhereOptions[] = [{ role_id: policy.ids('student') }];
    if (studentId) {
      where.push({ id: studentId });
    }
    if (query.group_id) {
      where.push({ group_id: query.group_id });
    }
    if (query.search?.trim()) {
      where.push(contains('name', query.search.trim()));
    }
    const students = await this.userRepository.findAll({
      attributes: [
        'id',
        'name',
        'group_id',
        'inactive',
        'fee_note',
        'monthly_fee',
        'start_date',
      ],
      where: { [Op.and]: where },
      order: [
        literal('"User"."group_id" NULLS FIRST'),
        literal('"User"."name" COLLATE "uk-x-icu"'),
        'id',
      ],
    });
    const ids = students.map((student) => student.id);
    const [groups, payments] = await Promise.all([
      this.groupRepository.findAll({
        attributes: ['id', 'name', 'monthly_fee'],
        where: {
          id: students.flatMap((student) => student.group_id ?? []),
        },
      }),
      this.paymentRepository.findAll({
        where: { student_id: ids, year: query.year },
      }),
    ]);
    const groupOf = new Map(groups.map((group) => [group.id, group]));
    const current = dateMonthIndex(today());

    return students
      .map((student) => {
        const group =
          student.group_id === null ? undefined : groupOf.get(student.group_id);
        const own = payments.filter((item) => item.student_id === student.id);
        const { cells, debt } = buildCells({
          studentId: student.id,
          year: query.year,
          fee: student.monthly_fee ?? group?.monthly_fee ?? 0,
          startDate: student.start_date,
          inactive: student.inactive === 1,
          payments: own,
          current,
        });
        return {
          student_id: student.id,
          name: student.name,
          group_id: student.group_id,
          group_name: group?.name ?? '',
          inactive: student.inactive,
          fee_note: student.fee_note ?? '',
          debt,
          cells,
          hasRecords: own.length > 0,
        };
      })
      .filter((row) => row.inactive === 0 || row.hasRecords)
      .map(({ hasRecords: _, ...row }) => row);
  }

  // Creates the month or changes it
  async save(dto: SavePaymentDto) {
    const student = await this.userRepository.findOne({
      attributes: ['id'],
      where: { id: dto.student_id, role_id: policy.ids('student') },
    });
    if (!student) {
      throw new NotFoundException('Учня не знайдено');
    }
    const [payment] = await this.paymentRepository.upsert(dto, {
      conflictFields: ['student_id', 'year', 'month'],
      returning: true,
    });
    return payment;
  }

  // Scopes of access.config.ts. A scope that is not listed here gives nothing
  private studentFor(studentId: number | undefined, access: AccessContext) {
    switch (access.scope) {
      case 'all':
        return studentId;
      case 'self':
        if (studentId !== undefined && studentId !== access.userId) {
          throw new ForbiddenException();
        }
        return access.userId;
      default:
        throw new ForbiddenException();
    }
  }
}
