"use client";

import { Button } from "@drakaniia/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@drakaniia/ui/form";
import { Input } from "@drakaniia/ui/input";
import { useForm } from "react-hook-form";

export default function FormDemo() {
  const form = useForm({ defaultValues: { username: "" } });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(() => form.reset())} className="w-full max-w-sm space-y-4">
        <FormField
          control={form.control}
          name="username"
          rules={{ minLength: { value: 2, message: "Use at least 2 characters." } }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="drakaniia" {...field} />
              </FormControl>
              <FormDescription>Your public display name.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
