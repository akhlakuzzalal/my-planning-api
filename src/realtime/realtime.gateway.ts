import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  ConnectedSocket,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UsersService } from '../users/users.service';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  },
})
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) {
      client.disconnect();
      return;
    }

    try {
      const payload = this.jwtService.verify<{ sub: string }>(token, {
        secret: this.config.get<string>('jwt.accessSecret'),
      });
      const user = await this.usersService.findById(payload.sub);
      if (!user || (!user.isVerified && !user.isSuperAdmin)) {
        client.disconnect();
      }
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage('project:join')
  joinProject(@ConnectedSocket() client: Socket, projectId: string) {
    client.join(roomFor(projectId));
  }

  @SubscribeMessage('project:leave')
  leaveProject(@ConnectedSocket() client: Socket, projectId: string) {
    client.leave(roomFor(projectId));
  }

  emitToProject(projectId: string, event: string, payload: unknown) {
    this.server.to(roomFor(projectId)).emit(event, payload);
  }
}

function roomFor(projectId: string) {
  return `project:${projectId}`;
}
