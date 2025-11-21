# Запросы GraphQL для информационной системы

Этот документ содержит все запросы GraphQL для взаимодействия с сущностями в информационной системе.

---

## 1. Запросы для авторизации и регистрации

### **Регистрация**
```graphql
mutation {
  register(createUserInput: {
    userName: "JohnDoe",
    email: "john@example.com",
    password: "password"
  }) {
    accessToken
  }
}
```

### **Авторизация**
```graphql
mutation {
  login(loginUserInput: {
    email: "john@example.com",
    password: "password"
  }) {
    accessToken
  }
}
```

---

## 2. Запросы для модели пользователя

### **Получить всех пользователей**
```graphql
query users {
  users {
    id
    userName
    email
    role
    photoPath
    createdAt
    updatedAt
  }
}
```

### **Получить пользователя по ID**
```graphql
query user {
  user(id: 1) {
    id
    userName
    email
    role
    photoPath
    createdAt
    updatedAt
    singers {
        singerName
    }
  }
}
```

### **Обновить пользователя с фото**
```graphql
mutation uploadPhoto(
		$updateUserInput: UpdateUserInput!, 
		$file: Upload
	) {
  update(updateUserInput: $updateUserInput, file: $file) {
    id
    userName
    photoPath
  }
}
```

#### Пример переменных:
```json 
{
  "updateUserInput": {
    "id": 1,
    "userName": "newUserName",
    "photoPath": null
  },
  "file": null
}
```

### **Удалить пользователя**
```graphql
mutation deleteUser ($id: Int!) {
	delete(id: $id) {
		id
		userName
		email
		role
		createdAt
		updatedAt
	}
}
```

### **Сменить роль пользователя**
```graphql
mutation ChangeUserRole($changeUserRoleInput: ChangeUserRoleInput!) {
  changeUserRole(changeUserRoleInput: $changeUserRoleInput) {
    id
    userName
    role
  }
}
```

#### Пример переменных:
```json
{
  "changeUserRoleInput": {
    "id": 1,
    "role": "admin"
  }
}
```

### **Добавить фото пользователя**
```graphql
mutation UploadUserPhoto($id: Float!, $file: Upload!) {
	uploadPhoto(id: $id, file: $file)
}
```

#### **Заголовок для добавления фото**
```x-apollo-operation-name: uploadUserPhoto```

#### Пример переменных:
```json
{
  "id": 1,
  "file": null
}
```

## 2. Запросы для модели певец

### **Получить всех певцов**
```graphql
query {
	singers {
		id
		singerName
		nickName
		biography
		photoPath
		birthDate
		deathDate
		careerStart
		careerEnd
	}
}
```

### **Получить певца по id**
```graphql
query GetSingerById($id: Int!) {
	singer(id: $id) {
		id
		singerName
		nickName
		biography
		photoPath
		birthDate
		deathDate
		careerStart
		careerEnd
	}
}
```

#### Пример переменных:
```json
{
	"id": 1
}
```

### **Создание певца**
```graphql
mutation {
	createSinger(
		createSingerInput: {
			singerName: "John Doe"
			nickName: "J.Doe"
			biography: "Some biography"
			birthDate: "1985-07-23T00:00:00.000Z"
			careerStart: "2005-01-01T00:00:00.000Z"
			careerEnd: "2015-01-01T00:00:00.000Z"
			deathDate: "2020-05-05T00:00:00.000Z"
		},
		userId: 1,
		file: null
	) {
		id
		singerName
		nickName
		biography
		photoPath
		birthDate
		careerStart
		careerEnd
		deathDate
	}
}
```

### **Удаление певца**
```graphql
mutation DeleteSinger($id: Int!) {
	delete(id: $id) {
		id
		singerName
	}
}
```

#### Пример переменных:
```json
{
	"id": 8
}
```