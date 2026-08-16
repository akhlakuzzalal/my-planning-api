import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum IssueActivityType {
  Created = 'created',
  StatusChanged = 'status_changed',
  Assigned = 'assigned',
  Unassigned = 'unassigned',
  DueDateChanged = 'due_date_changed',
  Updated = 'updated',
}

export type IssueActivityDocument = HydratedDocument<IssueActivity>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class IssueActivity {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Issue', required: true, index: true })
  issueId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ type: String, enum: IssueActivityType, required: true })
  type: IssueActivityType;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  actorId: Types.ObjectId;

  // The user an assignment activity refers to (who was assigned/unassigned).
  @Prop({ type: Types.ObjectId, ref: 'User' })
  targetUserId?: Types.ObjectId;

  @Prop({ type: Object })
  meta?: Record<string, unknown>;
}

export const IssueActivitySchema = SchemaFactory.createForClass(IssueActivity);
