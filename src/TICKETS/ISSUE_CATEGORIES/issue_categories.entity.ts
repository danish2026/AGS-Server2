import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  BelongsTo,
  HasMany,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";

@Table({ tableName: "TICKETS_ISSUE_CATEGORIES" })
export class IssueCategories extends Model<IssueCategories> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @ForeignKey(() => IssueCategories)
  @Column({ type: DataType.UUID, allowNull: true })
  parent_id: string;

  @BelongsTo(() => IssueCategories, "parent_id")
  parent: IssueCategories;

  @HasMany(() => IssueCategories, "parent_id")
  children: IssueCategories[];

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  is_active: boolean;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
