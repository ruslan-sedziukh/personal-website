import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  // `select: false` excludes field from queries by default. This helps prevent accidentally returning it in API responses. See [TypeORM’s hidden columns documentation](https://typeorm.io/docs/query-builder/select-query-builder/#hidden-columns).
  @Column({ select: false })
  password!: string;

  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt!: Date;
}
