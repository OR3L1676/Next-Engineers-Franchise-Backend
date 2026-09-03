import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity("mails")
export class Mail {
  @PrimaryGeneratedColumn()
  id: string;

  @Column({ length: 20, default: '' })
  firstName: string;

  @Column({ length: 20, default: '' })
  lastName: string;

  @Column({ length: 10 })
  phone: string;

  @Column()
  email: string;

  @Column({ length: 50, default: '' })
  address: string;

  @Column({ length: 300, default: '' })
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}
