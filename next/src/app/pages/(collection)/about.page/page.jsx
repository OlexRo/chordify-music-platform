'use client'

import SectionComponent from '@/components/container.component/section.component/section.component'
import { memo } from 'react'

const AboutPage = () => {
  return (
    <SectionComponent flag={false}>
      <div className="max-w-5xl mx-auto p-6 text-white">
        <h1 className="text-dynamicTitle font-bold mb-6 text-center">Правила платформы Chordify</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-dynamicMediumTitle font-semibold mb-4">1. Основные положения</h2>
            <p className="mb-4 leading-dynamicBase">
              Chordify - это платформа для музыкантов и исполнителей, где вы можете свободно делиться своими музыкальными произведениями, альбомами и плейлистами с сообществом.
            </p>
            <p className="leading-dynamicBase">
              Мы стремимся создать безопасное и творческое пространство для всех пользователей, поэтому просим соблюдать следующие правила.
            </p>
          </section>

          <section>
            <h2 className="text-dynamicMediumTitle font-semibold mb-4">2. Контент и авторские права</h2>
            <ul className="list-disc pl-6 space-y-3">
              <li className="leading-dynamicBase">Размещать можно только оригинальный контент, на который у вас есть авторские права</li>
              <li className="leading-dynamicBase">Запрещено размещение чужих произведений без разрешения правообладателя</li>
              <li className="leading-dynamicBase">Платформа оставляет за собой право удалять контент, нарушающий авторские права</li>
            </ul>
          </section>

          <section>
            <h2 className="text-dynamicMediumTitle font-semibold mb-4">3. Ограничения на контент</h2>
            <p className="mb-3 leading-dynamicBase">На платформе запрещено:</p>
            <ul className="list-disc pl-6 space-y-3">
              <li className="leading-dynamicBase">Использование нецензурной лексики без цензуры в названиях песен, альбомов, плейлистов и никнеймах</li>
              <li className="leading-dynamicBase">Размещение материалов, содержащих ненависть, дискриминацию или призывы к насилию</li>
              <li className="leading-dynamicBase">Контент порнографического или шокирующего характера</li>
              <li className="leading-dynamicBase">Пропаганда незаконной деятельности</li>
            </ul>
          </section>

          <section>
            <h2 className="text-dynamicMediumTitle font-semibold mb-4">4. Поведение пользователей</h2>
            <ul className="list-disc pl-6 space-y-3">
              <li className="leading-dynamicBase">Уважайте других пользователей и их творчество</li>
              <li className="leading-dynamicBase">Запрещены оскорбления, угрозы и домогательства</li>
              <li className="leading-dynamicBase">Спам и накрутка просмотров/лайков не допускаются</li>
            </ul>
          </section>

          <section>
            <h2 className="text-dynamicMediumTitle font-semibold mb-4">5. Ответственность</h2>
            <p className="leading-dynamicBase">
              Администрация оставляет за собой право удалять контент и блокировать пользователей, нарушающих эти правила, без предупреждения. При повторных нарушениях возможна полная блокировка аккаунта.
            </p>
          </section>

          <section className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-dynamicMediumTitle font-semibold mb-3">Создавайте, вдохновляйтесь, делитесь!</h2>
            <p className="leading-dynamicBase">
              Chordify создан для поддержки музыкального творчества. Соблюдая эти простые правила, мы вместе сделаем платформу лучше для всех участников сообщества.
            </p>
          </section>
        </div>
      </div>
    </SectionComponent>
  )
}

export default memo(AboutPage)