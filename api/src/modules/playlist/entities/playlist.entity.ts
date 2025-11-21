// Типы для использования в GraphQL-схемах
import {
  ObjectType,
  Field,
  Int,
  registerEnumType
} from '@nestjs/graphql';
// Валидация полей
import {
  IsDate, IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Length,
} from 'class-validator';
// Сущность пользователь
import { User } from '../../user/entities/user.entity';
import { PlaylistSong } from '../../playlist-song/entities/playlist-song.entity'

export enum PlaylistStatus {
  public = "public",
  private = "private",
  fromSinger = "fromSinger",
  fromAdmin = "fromAdmin"
}

// Регистрация enum в GraphQL
registerEnumType(PlaylistStatus, {
  name: 'PlaylistStatus',
  description: 'Статусы для плейлиста',
});

@ObjectType()
export class Playlist {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 100)
  titlePlaylist: string;

  @Field(() => PlaylistStatus, { defaultValue: PlaylistStatus.private })
  @IsNotEmpty()
  @IsEnum(PlaylistStatus)
  statusPlaylist: PlaylistStatus;

  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1)
  descriptionPlaylist?: string;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => User, { nullable: true })
  User?: User;
  
  @Field(() => [PlaylistSong], { nullable: true })
  PlaylistSong?: PlaylistSong[];
}
