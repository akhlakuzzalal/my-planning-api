import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TabDocument = HydratedDocument<Tab>;

@Schema({ timestamps: true })
export class Tab {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: 0 })
  order: number;
}

export const TabSchema = SchemaFactory.createForClass(Tab);
