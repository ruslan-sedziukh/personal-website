import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity';

export interface CreateInitialUserInput {
  readonly email: string;
  readonly password: string;
}

export class UserAlreadyExistsError extends Error {
  constructor() {
    super('The single user account already exists');
  }
}

const INITIAL_USER_CREATION_LOCK_KEY = 718479259138243;

export const normalizeEmail = (email: string): string =>
  email.trim().toLowerCase();

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async createInitialUser(input: CreateInitialUserInput): Promise<User> {
    return this.usersRepository.manager.transaction(async (manager) => {
      // `pg_advisory_xact_lock` is a PostgreSQL feature that prevents two simultaneous actions - https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADVISORY-LOCKS
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        INITIAL_USER_CREATION_LOCK_KEY,
      ]);

      if (await manager.exists(User, { where: {} })) {
        throw new UserAlreadyExistsError();
      }

      const user = manager.create(User, {
        email: normalizeEmail(input.email),
        password: input.password,
      });
      const savedUser = await manager.save(user);

      return manager.findOneByOrFail(User, { id: savedUser.id });
    });
  }

  findByEmailWithPasswordHash(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: normalizeEmail(email) })
      .getOne();
  }

  async findSoleUser(): Promise<User | null> {
    const [user] = await this.usersRepository.find({
      order: { id: 'ASC' },
      take: 1,
    });

    return user ?? null;
  }

  // TODO(create-admin): remove this temp method
  // It just added here to return password
  async findSoleUserWithPassword(): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .orderBy('user.id', 'ASC')
      .getOne();
  }

  async updatePassword(userId: number, password: string): Promise<void> {
    await this.usersRepository.update(userId, { password });
  }
}
