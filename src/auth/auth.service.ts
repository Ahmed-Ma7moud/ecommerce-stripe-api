import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterDTO } from './dto/register.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDTO } from './dto/login.dto';
import { Role } from 'src/users/role.enum';
import { Role as PrismaRole } from '@prisma/client';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async register(data: RegisterDTO) {
    try {
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const prismaRole =
        data.role === Role.ADMIN ? PrismaRole.admin : PrismaRole.user;
      const user = await this.prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email: data.email,
            password: hashedPassword,
            role: prismaRole,
            name: data.name,
          },
        });
        await tx.cart.create({
          data: {
            userId: newUser.id,
          },
        });
        return newUser;
      });
      const { stripeCustomerId, password, ...result } = user;
      return result;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Email already exists');
      }
      console.error(error.message);
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async login(data: LoginDTO) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: data.email },
      });
      if (!user) throw new BadRequestException('User not found');
      const isMatch = await bcrypt.compare(data.password, user.password);
      if (!isMatch) throw new BadRequestException('Invalid credentials');

      return {
        access_token: this.jwtService.sign({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.log(error.message);
      throw new InternalServerErrorException('Failed to login');
    }
  }
}
