import { Field, InputType, Int } from '@nestjs/graphql'
import { IsBoolean, IsDate, IsInt, IsNotEmpty, IsOptional, IsPositive, Length } from 'class-validator'

@InputType()
export class CreateSongInput {
  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1, 100)
  titleSong: string;

  @Field(() => Boolean)
  @IsBoolean()
  isSingle: boolean;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsOptional()
  isMat?: boolean;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsInt()
  @IsPositive()
  statusSong: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  songPath: string;

  @Field({ nullable: true })
  @IsNotEmpty()
  @IsDate()
  releaseDate: Date;

  @Field(() => Int, { nullable: true })
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int, { nullable: true })
  @IsInt()
  @IsPositive()
  albumId: number;

  @Field(() => Int, { nullable: true })
  @IsInt()
  @IsPositive()
  genreId: number;

  @Field(() => [Int], { nullable: true })
  @IsOptional()
  collaboratorIds?: number[];
}