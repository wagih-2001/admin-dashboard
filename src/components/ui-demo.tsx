import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

export default function UIDemo() {
  const [name, setName] = useState('');

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">shadcn/ui Playground</h1>
          <p className="text-muted-foreground">Testing our UI components.</p>
        </div>

        {/* Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>
              Different button variants and sizes.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
          </CardContent>
        </Card>

        {/* Input */}
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Controlled input example.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            <Input
              placeholder="Enter your name"
              value={name}
              onChange={event => setName(event.target.value)}
            />

            <p className="text-sm text-muted-foreground">
              Your name: {name || 'Not entered yet'}
            </p>
          </CardContent>
        </Card>

        {/* Dialog */}
        <Card>
          <CardHeader>
            <CardTitle>Dialog</CardTitle>
          </CardHeader>

          <CardContent>
            <Dialog>
              <DialogTrigger render={<Button />}>Open Dialog</DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirm Action</DialogTitle>

                  <DialogDescription>
                    This is a dialog component from shadcn/ui.
                  </DialogDescription>
                </DialogHeader>

                <Button>Confirm</Button>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Dropdown */}
        <Card>
          <CardHeader>
            <CardTitle>Dropdown Menu</CardTitle>
          </CardHeader>

          <CardContent>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />}>
                Options
              </DropdownMenuTrigger>

              <DropdownMenuContent>
                <DropdownMenuItem>Edit</DropdownMenuItem>

                <DropdownMenuItem>Duplicate</DropdownMenuItem>

                <DropdownMenuItem>Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
