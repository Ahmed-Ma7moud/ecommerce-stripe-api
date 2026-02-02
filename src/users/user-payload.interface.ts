import { Role } from './role.enum';
export interface UserPayload {
  id: string;
  username: string;
  role: Role;
}
