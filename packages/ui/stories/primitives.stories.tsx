import type { Meta, StoryObj } from "@storybook/react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  DatePicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormDescription,
  FormItem,
  FormLabel,
  Input,
  Progress,
  Select,
  SelectOption,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../index";

const meta = {
  title: "Design System/Primitives",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const KitchenSink: Story = {
  render: () => (
    <div className="grid max-w-5xl gap-8">
      <div className="flex flex-wrap gap-3">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Badge>Badge</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Lead intake</CardTitle>
          <CardDescription>Form, inputs, and controls.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form className="grid max-w-lg gap-4">
            <FormItem>
              <FormLabel>Email</FormLabel>
              <Input placeholder="owner@academy.com" />
              <FormDescription>Stored in Combat CRM with explicit source attribution.</FormDescription>
            </FormItem>
            <Textarea placeholder="Tell us what is broken on the current site." />
            <Select defaultValue="bjj">
              <SelectOption value="bjj">Brazilian Jiu-Jitsu</SelectOption>
              <SelectOption value="mma">MMA</SelectOption>
            </Select>
            <div className="flex items-center gap-4">
              <Checkbox aria-label="Marketing consent" />
              <Switch aria-label="Priority lead" />
            </div>
          </Form>
        </CardContent>
      </Card>
      <Tabs defaultValue="calendar">
        <TabsList>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>
        <TabsContent value="calendar">
          <Calendar />
        </TabsContent>
        <TabsContent value="data">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead>Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Performance</TableCell>
                <TableCell>98</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
      <Accordion>
        <AccordionItem open>
          <AccordionTrigger>Why no screenshots?</AccordionTrigger>
          <AccordionContent>The comparator runs live iframe HTML so prospects can inspect the real work.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Command>
        <CommandInput placeholder="Search components..." />
        <CommandGroup>
          <CommandItem>Button</CommandItem>
          <CommandItem>Comparator</CommandItem>
        </CommandGroup>
      </Command>
      <div className="flex items-center gap-6">
        <Avatar>
          <AvatarFallback>CC</AvatarFallback>
        </Avatar>
        <Progress value={92} />
        <Skeleton className="h-10 w-32" />
        <Tooltip>
          <TooltipTrigger>
            <Button variant="outline">Hover</Button>
          </TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </div>
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discovery call</DialogTitle>
            <DialogDescription>Dialog primitive with owned styling.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
      <DatePicker />
    </div>
  ),
};
