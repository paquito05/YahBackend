import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './entities/session.entity';
import { CreateSessionDto } from './dto/create-session.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private readonly repo: Repository<Session>,
  ) {}

  create(dto: CreateSessionDto) {
    const session = this.repo.create({
      ...dto,
      expiresAt: new Date(dto.expiresAt),
    });
    return this.repo.save(session);
  }

  findAll() {
    return this.repo.find({
      relations: ['user', 'company'],
      order: { createdAt: 'DESC' },
    });
  }

  findByUser(userId: number) {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const session = await this.repo.findOne({ where: { id } });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async revoke(id: number) {
    const session = await this.findOne(id);
    session.revokedAt = new Date();
    return this.repo.save(session);
  }

  async remove(id: number) {
    const session = await this.findOne(id);
    await this.repo.remove(session);
  }
}
