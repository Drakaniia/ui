import { Button } from "@drakaniia/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@drakaniia/ui/card";

export default function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Deploy preview</CardTitle>
        <CardDescription>Built from main 2 minutes ago.</CardDescription>
        <CardAction>
          <Button variant="link" size="sm">
            Logs
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm">All 30 checks passed. The preview is ready to share.</CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">Promote</Button>
        <Button size="sm" variant="ghost">
          Dismiss
        </Button>
      </CardFooter>
    </Card>
  );
}
