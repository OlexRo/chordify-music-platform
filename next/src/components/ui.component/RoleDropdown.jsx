'use client'

import { useMutation } from '@apollo/client'
import { Listbox, Transition } from '@headlessui/react'
import { CheckIcon } from '@heroicons/react/20/solid'
import { Fragment, memo } from 'react'
import { UPDATE_USER_ROLE } from '../../graphql/graphql.mutations/user.mutation'

const RoleDropdown = ({ userId, currentRole }) => {
  const [updateUserRole] = useMutation(UPDATE_USER_ROLE)

  const roles = [
    { id: 1, title: 'Пользователь', value: 'user' },
    { id: 2, title: 'Певец', value: 'singer' },
    { id: 3, title: 'Админ', value: 'admin' },
    { id: 4, title: 'Супер-админ', value: 'superAdmin' },
  ]

  const getRoleStyles = (role) => {
    switch(role) {
      case 'user':
        return {
          borderColor: '#2A7D71',
          backgroundColor: 'rgba(42, 125, 113, 0.08)'
        }
      case 'admin':
        return {
          borderColor: '#548AFD',
          backgroundColor: 'rgba(84, 137, 253, 0.11)'
        }
      case 'singer':
        return {
          borderColor: '#FFBB5A',
          backgroundColor: 'rgba(255, 187, 90, 0.18)'
        }
      case 'superAdmin':
        return {
          borderColor: '#FF6665',
          backgroundColor: 'rgba(255, 102, 101, 0.19)'
        }
      default:
        return {
          borderColor: '#2A7D71',
          backgroundColor: 'rgba(42, 125, 113, 0.08)'
        }
    }
  }

  const handleRoleChange = async (role) => {
    try {
      if (!userId) {
        throw new Error('User ID is required')
      }
      
      await updateUserRole({
        variables: {
          id: parseInt(userId),
          role: role.value
        }
      })
    } catch (error) {
      console.error('Error updating role:', error)
    }
  }

  const currentStyles = getRoleStyles(currentRole)

  const translateRole = (role) => {
  switch(role) {
    case 'user':
      return 'пользователь';
    case 'singer':
      return 'певец';
    case 'admin':
      return 'админ';
    case 'superAdmin':
      return 'супер-админ';
    default:
      return role;
  }
};

  return (
    <Listbox 
      value={roles.find(r => r.value === currentRole)} 
      onChange={handleRoleChange}
    >
      <div className="relative">
        <Listbox.Button 
          className="border-2 w-[110px] text-center rounded-[20px] px-[10px] py-[2px] text-dynamicLite truncate"
          style={{
            borderColor: currentStyles.borderColor,
            backgroundColor: currentStyles.backgroundColor
          }}
        >
          {translateRole(currentRole)}
        </Listbox.Button>
        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm z-10">
            {roles.map((role) => {
              const roleStyles = getRoleStyles(role.value)
              return (
                <Listbox.Option
                  key={role.id}
                  className={({ active }) =>
                    `relative cursor-default select-none py-2 pl-10 pr-4 ${
                      active ? 'bg-primaryAccent/10 text-primaryAccent' : 'text-gray-900'
                    }`
                  }
                  value={role}
                >
                  {({ selected }) => (
                    <>
                      <span
                        className={`block truncate cursor-pointer text-dynamicLite`}
                      >
                        {role.title}
                      </span>
                      {selected ? (
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3" style={{ color: roleStyles.borderColor }}>
                          <CheckIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              )
            })}
          </Listbox.Options>
        </Transition>
      </div>
    </Listbox>
  )
}

export default memo(RoleDropdown)