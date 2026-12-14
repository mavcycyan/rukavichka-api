import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { fn, col, Op, type WhereOptions } from 'sequelize';
import type { AccessContext } from '../access/policy.js';
import { policy } from '../access/project-policy.js';
import { today } from '../common/dates.js';
import { TrainerGroupsService } from '../groups/trainer-groups.service.js';
import { User } from '../users/users.model.js';
import {
  Attendance,
  ATTENDANCE_STATUSES,
  type AttendanceStatus,
} from './attendance.model.js';
import type { MarkAttendanceDto } from './dto/mark-attendance.dto.js';
import type { MonthQueryDto } from './dto/month-query.dto.js';
import type { StudentMonthQueryDto } from './dto/student-month-query.dto.js';

type Stats = Record<number, Record<AttendanceStatus, number>>;

// Days of the month: from the first one, before the first one of the next
const monthDates = ({ year, month }: MonthQueryDto): WhereOptions => {
  const date = (y: number, m: number) =>
    `${y}-${String(m).padStart(2, '0')}-01`;
  const next = month === 12 ? date(year + 1, 1) : date(year, month + 1);
  return { date: { [Op.gte]: date(year, month), [Op.lt]: next } };
};

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(Attendance) private attendanceRepository: typeof Attendance,
    @InjectModel(User) private userRepository: typeof User,
    private trainerGroups: TrainerGroupsService,
  ) {}

  async getMonth(query: StudentMonthQueryDto, access: AccessContext) {
    await this.findStudent(query.student_id, access);
    return this.attendanceRepository.findAll({
      where: { student_id: query.student_id, ...monthDates(query) },
      order: ['date'],
    });
  }

  // { student_id: { present, absent, absent_no_reason } } for those who have marks
  async getStats(query: MonthQueryDto, access: AccessContext) {
    const where: WhereOptions[] = [monthDates(query)];
    if (access.scope === 'group') {
      const students = await this.userRepository.findAll({
        attributes: ['id'],
        where: {
          role_id: policy.ids('student'),
          group_id: await this.trainerGroups.groupIds(access.userId),
        },
      });
      where.push({ student_id: students.map((student) => student.id) });
    } else if (access.scope !== 'all') {
      throw new ForbiddenException();
    }
    const counts = (await this.attendanceRepository.findAll({
      attributes: ['student_id', 'status', [fn('COUNT', col('id')), 'count']],
      where: { [Op.and]: where },
      group: ['student_id', 'status'],
      raw: true,
    })) as unknown as {
      student_id: number;
      status: AttendanceStatus;
      count: string;
    }[];

    const stats: Stats = {};
    for (const { student_id, status, count } of counts) {
      stats[student_id] ??= Object.fromEntries(
        ATTENDANCE_STATUSES.map((name) => [name, 0]),
      ) as Record<AttendanceStatus, number>;
      stats[student_id][status] = Number(count);
    }
    return stats;
  }

  // Creates, changes or removes the mark of the day
  async mark(dto: MarkAttendanceDto, access: AccessContext) {
    if (dto.date > today()) {
      throw new BadRequestException('Не можна відмітити майбутню дату');
    }
    await this.findStudent(dto.student_id, access);
    const key = { student_id: dto.student_id, date: dto.date };
    if (dto.status === null) {
      await this.attendanceRepository.destroy({ where: key });
      return null;
    }
    const [mark] = await this.attendanceRepository.upsert(
      { ...key, status: dto.status, note: dto.note ?? '' },
      { conflictFields: ['student_id', 'date'], returning: true },
    );
    return mark;
  }

  private async findStudent(id: number, access: AccessContext) {
    const student = await this.userRepository.findOne({
      attributes: ['id', 'role_id', 'group_id'],
      where: { id, role_id: policy.ids('student') },
    });
    if (!student) {
      throw new NotFoundException('Учня не знайдено');
    }
    if (!(await this.canSee(student, access))) {
      throw new ForbiddenException();
    }
    return student;
  }

  // Scopes of access.config.ts. A scope that is not listed here gives nothing
  private async canSee(student: User, access: AccessContext) {
    switch (access.scope) {
      case 'all':
        return true;
      case 'self':
        return student.id === access.userId;
      case 'group':
        return this.trainerGroups.teaches(access.userId, student);
      default:
        return false;
    }
  }
}
