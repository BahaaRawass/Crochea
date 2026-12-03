import { useEffect, useState } from "react";
import type { NewUser, User } from "../types/users";
import { addUser, fetchUsers } from "../services/usersService";

export function useUsers() {
  const [Users, setUsers] = useState<User[]>([]);
  const [Loading, setLoading] = useState<boolean>(false);
  const [Error, setError] = useState<string>("");

  function resetStates() {
    setLoading(false);
    setError("");
  }

  function SetError(error: string) {
    setLoading(false);
    setError(error);
  }

  useEffect(() => {
    async function FetchUsers() {
      resetStates();

      const { data, error } = await fetchUsers();

      if (error) {
        console.error("Error fetching products:\n", error);
        return SetError(`An Error has occurred while fetching products`);
      }

      setUsers(data);
      setLoading(false);
    }

    FetchUsers();
  }, []);

  async function AddUser(user: NewUser) {
    const { error } = await addUser(user);

    if (error) {
      console.error("Error adding user:\n", error);
      SetError(`An Error has occurred while adding a user`);
      return false;
    }

    return true;
  }

  return { Users, Loading, Error, AddUser };
}
