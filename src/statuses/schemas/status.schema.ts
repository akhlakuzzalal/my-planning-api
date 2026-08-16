import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StatusDocument = HydratedDocument<Status>;

@Schema({ timestamps: true })
export class Status {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '#8c8c8c' })
  color: string;

  @Prop({ default: 0 })
  order: number;
}

export const StatusSchema = SchemaFactory.createForClass(Status);
