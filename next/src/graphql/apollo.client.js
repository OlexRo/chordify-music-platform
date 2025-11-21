// Модули из @apollo/client
import { ApolloClient, InMemoryCache } from '@apollo/client'
// Функцию для загрузки файлов
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs'

// Ссылка для загрузки файлов
const uploadLink = createUploadLink({
  uri: `${process.env.NEXT_PUBLIC_BACKEND_URL}/graphql`
})

// Экземпляр Apollo Client
const client = new ApolloClient({
  link: uploadLink,
  cache: new InMemoryCache()
})

export default client