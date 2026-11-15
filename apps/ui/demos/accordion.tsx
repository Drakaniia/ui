import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@drakaniia/ui/accordion";

export default function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="install" className="w-full max-w-md">
      <AccordionItem value="install">
        <AccordionTrigger>How do I install it?</AccordionTrigger>
        <AccordionContent>Copy the source with the CLI, or install @drakaniia/ui from npm.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="style">
        <AccordionTrigger>Can I restyle it?</AccordionTrigger>
        <AccordionContent>Yes. Every part takes a className and reads the shadcn theme tokens.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="a11y">
        <AccordionTrigger>Is it accessible?</AccordionTrigger>
        <AccordionContent>It is built on Radix, so keyboard and screen reader support come built in.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
