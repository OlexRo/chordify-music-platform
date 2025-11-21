import { Field, Int, ObjectType } from '@nestjs/graphql'
import { IsDate, IsInt, IsNotEmpty, IsString } from 'class-validator'

@ObjectType()
export class SongCollaborator {
  @Field(() => Int)
  @IsInt()
  @IsNotEmpty()
  id: number;

  @Field(() => Int)
  @IsInt()
  @IsNotEmpty()
  songId: number;

  @Field(() => Int)
  @IsInt()
  @IsNotEmpty()
  singerId: number;

  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  singerName: string;

  @Field()
  @IsDate()
  createdAt: Date;
}