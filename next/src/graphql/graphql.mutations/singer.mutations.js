// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для добавления 'лайка' исполнителю
export const CREATE_LIKE_SINGER = gql`
	mutation CreateLikeSinger($userId: Int!, $singerId: Int!) {
		createLikeSinger(createLikeSingerInput: { userId: $userId, singerId: $singerId }) {
			id
			flag
			createdAt
			updatedAt
			singerId
			userId
		}
	}
`;

// Мутация для удаления 'лайка' у исполнителя
export const DELETE_LIKE_SINGER = gql`
	mutation DeleteLikeSinger($userId: Int!, $singerId: Int!) {
		deleteLikeSinger(userId: $userId, singerId: $singerId) {
			id
			userId
			singerId
		}
	}
`;

// Мутация для создания певца
export const CREATE_SINGER = gql`
	mutation CreateSinger($userId: Int!, $createSingerInput: CreateSingerInput!, $file: Upload) {
		createSinger(userId: $userId, createSingerInput: $createSingerInput, file: $file) {
			id
			group
			nickName
			biography
			photoPath
			birthDate
			deathDate
			careerStart
			careerEnd
			statusSinger
			createdAt
			updatedAt
		}
	}
`

// Мутация для обновления певца
export const UPDATE_SINGER = gql`
	mutation updateSinger(
		$singerId: Int!,
		$updateSingerInput: UpdateSingerInput!,
		$file: Upload
	) {
		updateSinger(
			singerId: $singerId,
			updateSingerInput: $updateSingerInput,
			file: $file
		) {
			id
			group
			nickName
			biography
			photoPath
			birthDate
			deathDate
			careerStart
			careerEnd
			statusSinger
			createdAt
			updatedAt
		}
	}
`

export const DELETE_SINGER = gql`
	mutation DeleteSinger($singerId: Int!) {
		deleteSinger(singerId: $singerId) {
			id
		}
	}
`;