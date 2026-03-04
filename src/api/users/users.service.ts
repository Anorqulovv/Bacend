import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not } from 'typeorm';

import { User } from 'src/core/entity/user.entity';
import type { UserRopository } from 'src/core/repository/user.repository';

import { BaseService } from 'src/infrastructure/utils/BaseService';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { Roles } from 'src/common/enum/userEnum';
import { envConfig } from 'src/config';
import { CryptoService } from 'src/infrastructure/helpers/Crypto';

import { succesRes } from 'src/infrastructure/utils/succes-res';
import { ISucces } from 'src/infrastructure/utils/succes.interface';

@Injectable()
export class UsersService
  extends BaseService<CreateUserDto, UpdateUserDto, User>
  implements OnModuleInit
{
  constructor(
    @InjectRepository(User) private readonly userRepo: UserRopository,
    private readonly crypto: CryptoService,
  ) {
    super(userRepo);
  }

  async onModuleInit() {
    const existsSuperAdmin = await this.getRepository.findOne({
      where: { role: Roles.SUPERADMIN },
    });

    if (!existsSuperAdmin) {
      const superAdmin = this.getRepository.create({
        username: envConfig.SUPERADMIN.USERNAME,
        password: await this.crypto.hashPassword(envConfig.SUPERADMIN.PASSWORD),
        email: envConfig.SUPERADMIN.EMAIL,
        role: Roles.SUPERADMIN,
      });

      await this.getRepository.save(superAdmin);
    }
  }

  // ✅ Controller shu methodni chaqiryapti
  async createUser(dto: CreateUserDto, role: Roles): Promise<ISucces> {
    const { username, email, password } = dto;

    const existsUsername = await this.getRepository.findOne({
      where: { username },
    });
    if (existsUsername) {
      throw new ConflictException('username already exists');
    }

    const existsEmail = await this.getRepository.findOne({
      where: { email },
    });
    if (existsEmail) {
      throw new ConflictException('email already exists');
    }

    const hashPass = await this.crypto.hashPassword(password);

    const user = this.getRepository.create({
      ...dto,
      password: hashPass,
      role,
    });

    const saved = await this.getRepository.save(user);

    // passwordni response'dan olib tashlaymiz
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pw, ...safeUser } = saved as any;

    return succesRes(safeUser, 201);
  }

  async update(id: string, dto: UpdateUserDto): Promise<ISucces> {
    const current = await this.getRepository.findOne({ where: { id } });
    if (!current) throw new NotFoundException(`User with ID ${id} not found`);

    if (dto.username && dto.username !== current.username) {
      const existsUsername = await this.getRepository.findOne({
        where: { username: dto.username, id: Not(id) },
      });
      if (existsUsername) throw new ConflictException('username already exists');
    }

    if (dto.email && dto.email !== current.email) {
      const existsEmail = await this.getRepository.findOne({
        where: { email: dto.email, id: Not(id) },
      });
      if (existsEmail) throw new ConflictException('email already exists');
    }

    const updateData: any = { ...dto };
    if (dto.password) {
      updateData.password = await this.crypto.hashPassword(dto.password);
    }

    await this.getRepository.update(id, updateData);

    const updated = await this.getRepository.findOne({ where: { id } });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pw, ...safeUser } = (updated ?? {}) as any;

    return succesRes(safeUser);
  }
}