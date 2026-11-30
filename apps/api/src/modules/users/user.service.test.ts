import { vi, it, expect, describe, beforeEach } from 'vitest';
import { Test } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UserService', () => {
  let usersService: UsersService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    usersService = moduleRef.get(UsersService);
  });

  describe('createUser', () => {
    it('creates user if there is no other user stored', async () => {
      const email = 'test@test.com';
      const password = 'strong-as-hell';

      const result = await usersService.createUser({
        email,
        password,
      });

      expect(false).toBeTruthy();

      expect(result).toEqual({
        email,
        password,
      });
    });
  });
});
