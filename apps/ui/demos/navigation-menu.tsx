import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@drakaniia/ui/navigation-menu";

export default function NavigationMenuDemo() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1">
              <li>
                <NavigationMenuLink href="/docs/installation">
                  <span className="font-medium">Installation</span>
                  <span className="text-muted-foreground">npm package or CLI.</span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="/docs/theming">
                  <span className="font-medium">Theming</span>
                  <span className="text-muted-foreground">Tokens and the customizer.</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs/cli" className={navigationMenuTriggerStyle()}>
            CLI
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
