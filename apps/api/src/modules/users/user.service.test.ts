import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

describe('UserService', () => {
  let usersService: UsersService;
  // let moduleRef: TestingModule;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: () => ({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            entities: [User],
            synchronize: true,
            dropSchema: true,
          }),
        }),
        TypeOrmModule.forFeature([User]),
      ],

      providers: [UsersService],
    }).compile();

    usersService = moduleRef.get(UsersService);
  });

  // afterEach(() => {
  //   const user = moduleRef.get(User);
  //   await user.createQueryBuilder().delete().from(User).execute();
  // });

  describe('createUser', () => {
    it('creates user if there is no other user stored', async () => {
      const email = 'test@test.com';
      const password = 'strong-as-hell';

      const result = await usersService.createUser({
        email,
        password,
      });

      expect(result).toHaveProperty('email', email);
      expect(result).toHaveProperty('password', undefined);
    });

    it('throws error if there is another user stored', async () => {
      const email = 'test@test.com';
      const password = 'strong-as-hell';

      const firstCreateResult = await usersService.createUser({
        email,
        password,
      });

      expect(firstCreateResult).toHaveProperty('email', email);
      expect(firstCreateResult).toHaveProperty('password', undefined);

      const secondCreateResult = usersService.createUser({
        email,
        password,
      });

      await expect(secondCreateResult).rejects.toThrow();
    });
  });
});
