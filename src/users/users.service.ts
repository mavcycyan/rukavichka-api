import {
  Injectable,
  Logger,
  NotFoundException,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcryptjs';
import { User } from './users.model.js';

const HASH_ROUNDS = 10;

@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User) private userRepository: typeof User,
    private config: ConfigService,
  ) {}

  // The first user, from ADMIN_LOGIN and ADMIN_PASSWORD
  async onApplicationBootstrap() {
    const login = this.config.get<string>('ADMIN_LOGIN');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (login && password && !(await this.findByLogin(login))) {
      await this.create('Адміністратор', login, password);
      this.logger.log(`User ${login} created`);
    }
  }

  async create(name: string, login: string, password: string) {
    const password_hash = await bcrypt.hash(password, HASH_ROUNDS);
    return this.userRepository.create({ name, login, password_hash });
  }

  async getById(id: number) {
    const user = await this.userRepository.findByPk(id);
    if (!user) {
      throw new NotFoundException('Користувача не знайдено');
    }
    return user;
  }

  // An empty login belongs to those who don't log in
  async findByLogin(login: string) {
    const value = login.trim();
    return value
      ? this.userRepository.findOne({ where: { login: value } })
      : null;
  }

  // Runs on every request with a token
  findForAuth(id: number) {
    return this.userRepository.findByPk(id);
  }
}
