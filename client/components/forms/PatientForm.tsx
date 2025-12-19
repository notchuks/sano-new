"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import CustomFormField from "../CustomFormField"
import SubmitButton from "../SubmitButton"
import { useState } from "react"
import { UserFormValidation } from "@/lib/validation"
import { useRouter } from "next/navigation"
import { createUser } from "@/lib/actions/patient.actions"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { registerUser } from "@/lib/features/auth/authSlice"

export enum FormFieldType {
  INPUT = "input",
  TEXTAREA = "textarea",
  PHONE_INPUT = "phoneInput",
  CHECKBOX = "checkbox",
  DATE_PICKER = "datePicker",
  SELECT = "select",
  SKELETON = "skeleton",
}

const PatientForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);

  const form = useForm<z.infer<typeof UserFormValidation>>({
    resolver: zodResolver(UserFormValidation),
    defaultValues: {
      firstname: "",
      lastname: "",
      email: "",
      phone: "",
    },
  })

  async function onSubmit({ firstname, lastname, email, phone }: z.infer<typeof UserFormValidation>) {
    setIsLoading(true);
    console.log({ firstname, lastname, email, phone });

    try {
      const userData = { firstname, lastname, email, phone };

      // appwrite
      // const user = await createUser(userData);

      // redux-toolkit-query
      const response = await dispatch(registerUser({ email: 'test@example.com', password: 'Pass123!', firstName: "John", lastName: "Doe" }));

      if (response.meta.requestStatus === 'fulfilled') {
        router.push(`/patients/${user.$id}/register`);
      }

      if (registerUser.fulfilled.match(response)) {
        const user = response.payload.user;
        console.log('Registered user:', user);
        router.push(`/patients/${user.id}/register`);
      } else if (registerUser.rejected.match(response)) {
        console.error('Registration failed:', response.payload);
      };
      
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex-1">
        <section className="mb-12 space-y-4">
          <h1 className="header">Hi There 👋</h1>
          <p className="text-dark-700">Schedule your first appointment</p>
        </section>

        <div className="flex space-x-3">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="firstname"
            label="Firstname"
            placeholder="John"
            iconSrc="/assets/icons/user.svg"
            iconAlt="user"
          />
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="lastname"
            label="Lastname"
            placeholder="Doe"
            iconSrc="/assets/icons/user.svg"
            iconAlt="user"
          />
        </div>

        <CustomFormField
          fieldType={FormFieldType.INPUT}
          control={form.control}
          name="email"
          label="Email"
          placeholder="user@healthy.com"
          iconSrc="/assets/icons/email.svg"
          iconAlt="email"
        />

        <CustomFormField
          fieldType={FormFieldType.PHONE_INPUT}
          control={form.control}
          name="phone"
          label="Phone Number"
          placeholder="0801 234 5678"
        />

        <SubmitButton isLoading={isLoading} >Get Started</SubmitButton>
      </form>
    </Form>
  )
}

export default PatientForm;