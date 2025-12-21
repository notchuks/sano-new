import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiClient } from "../apiClient";

export const usersApi = createApi({
  reducerPath: "fetchUsers",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:8000/api",
    prepareHeaders(headers: any) {
      return headers;
    },
    credentials: "include",
  }),
  tagTypes: ["Users"],
  endpoints: (builder) => ({
    fetchUsers: builder.query<User[], string>({
      query: (userId) => {
        return {
          url: `/users/`,
        };
      },
    }),
    fetchUser: builder.query<User, string>({
      query: (userId) => {
        return {
          url: `/users/${userId}`,
        };
      },
    }),
    deleteUser: builder.mutation<string, string>({
      query(userId) {
        return {
          url: `/users/${userId}`,
          method: "DELETE",
        };
      },
      // Invalidates all Post-type queries providing the `LIST` id - after all, depending of the sort order,
      // that newly created post could show up in any lists.
      invalidatesTags: [{ type: "Users", id: "LIST" }],
    }),
    createUser: builder.mutation<User, Partial<User>>({
      query(body) {
        return {
          url: `/users/`,
          method: "POST",
          body,
        };
      },
      // Invalidates all Post-type queries providing the `LIST` id - after all, depending of the sort order,
      // that newly created post could show up in any lists.
      invalidatesTags: [{ type: "Users", id: "LIST" }],
    }),
  }),
});

export const {
  useFetchUsersQuery,
  useFetchUserQuery,
  useDeleteUserMutation,
  useCreateUserMutation
} = usersApi;
