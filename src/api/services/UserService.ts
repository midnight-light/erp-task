import { Service } from 'typedi';

@Service()
export class UserService {
  constructor() {}
  public test(): string {
    return 'Hello World';
  }
}
