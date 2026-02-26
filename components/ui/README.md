# UI Components Library

This directory contains all the shadcn/ui components ready to use in your project.

## Available Components

### Layout & Structure
- **Card** - Container for content with header, body, and footer
- **Separator** - Visual divider between content
- **AspectRatio** - Maintains aspect ratio for content
- **Resizable** - Resizable panels and groups
- **ScrollArea** - Custom scrollable areas

### Navigation
- **NavigationMenu** - Main navigation component
- **Menubar** - Menu bar for applications
- **Breadcrumb** - Navigation breadcrumbs
- **Pagination** - Page navigation controls
- **Tabs** - Tabbed interface

### Forms & Inputs
- **Button** - Various button styles and sizes
- **Input** - Text input fields
- **Textarea** - Multi-line text input
- **Select** - Dropdown selection
- **Checkbox** - Checkbox input
- **RadioGroup** - Radio button groups
- **Switch** - Toggle switch
- **Slider** - Range slider input
- **InputOTP** - One-time password input
- **Label** - Form labels
- **Form** - Form wrapper with validation

### Data Display
- **Table** - Data tables
- **Badge** - Status badges and labels
- **Avatar** - User profile images
- **Skeleton** - Loading placeholders
- **Progress** - Progress indicators
- **Chart** - Data visualization charts

### Feedback & Overlays
- **Alert** - Alert messages
- **AlertDialog** - Modal alert dialogs
- **Dialog** - Modal dialogs
- **Sheet** - Slide-out panels
- **Drawer** - Mobile-friendly drawers
- **Popover** - Floating content
- **Tooltip** - Hover tooltips
- **HoverCard** - Rich hover content
- **Toaster** - Toast notifications

### Interactive
- **Accordion** - Collapsible content
- **Collapsible** - Simple collapsible content
- **Command** - Command palette
- **ContextMenu** - Right-click menus
- **DropdownMenu** - Dropdown menus
- **Toggle** - Toggle buttons
- **ToggleGroup** - Groups of toggle buttons
- **Carousel** - Image/content carousels

## Usage Examples

### Basic Button
```tsx
import { Button } from '@/components/ui/button';

<Button variant="default" size="lg">
  Click me
</Button>
```

### Card with Content
```tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
</Card>
```

### Form with Input
```tsx
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

<Form>
  <FormField
    control={form.control}
    name="email"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input placeholder="Enter your email" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
  <Button type="submit">Submit</Button>
</Form>
```

### Data Table
```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
      <TableCell>Active</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Alert Dialog
```tsx
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="outline">Show Dialog</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Continue</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Importing Components

You can import components individually:
```tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
```

Or import multiple components from the index:
```tsx
import { Button, Card, CardContent, Input, Label } from '@/components/ui';
```

## Styling

All components use Tailwind CSS and support:
- Custom className props
- Variant props for different styles
- Size props for different sizes
- Dark mode support
- Responsive design

## Accessibility

All components are built with accessibility in mind:
- ARIA attributes
- Keyboard navigation
- Screen reader support
- Focus management
- Color contrast compliance
