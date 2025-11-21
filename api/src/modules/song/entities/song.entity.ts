import { Field, Int, ObjectType } from '@nestjs/graphql'
import { IsBoolean, IsDate, IsInt, IsNotEmpty, IsOptional, IsPositive, Length } from 'class-validator'
import { Album } from '../../album/entities/album.entity'
import { Genre } from '../../genre/entities/genre.entity'
import { Singer } from '../../singer/entities/singer.entity'
import { SongCollaborator } from './song-collaborator.entity'

@ObjectType()
export class Song {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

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
  photoPath: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 10)
  fileExtension: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  songPath: string;

  @Field()
  @IsNotEmpty()
  @IsDate()
  releaseDate: Date;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int, { nullable: true })
  @IsInt()
  @IsPositive()
  albumId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  genreId: number;

  @Field(() => Album, { nullable: true })
  Album?: Album;

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;

  @Field(() => Genre, { nullable: true })
  Genre?: Genre;

  @Field(() => [SongCollaborator], { nullable: true })
  Collaborators?: SongCollaborator[];
}