import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, Presentation } from "lucide-react";
import { toast } from "sonner";

export const PresentationSection = () => {
  const handleDownload = () => {
    // In a real app, this would trigger an actual file download
    toast.success("Presentation download started!");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card hover:shadow-elevated transition-shadow duration-300">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-gradient-primary">
              <Presentation className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl">Presentation</CardTitle>
          <CardDescription className="text-base">
            This section presents an overview of Text Mining concepts, techniques, and applications.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              Text Mining is the process of extracting meaningful information from unstructured text data.
              This presentation covers:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-4">
              <li>Core concepts and methodologies in text mining</li>
              <li>Natural Language Processing (NLP) techniques</li>
              <li>Sentiment analysis and opinion mining</li>
              <li>Text classification and clustering</li>
              <li>Real-world applications and case studies</li>
            </ul>
          </div>
          <div className="flex justify-center pt-4">
            <Button 
              size="lg" 
              onClick={handleDownload}
              className="bg-gradient-primary hover:opacity-90 transition-opacity"
            >
              <FileDown className="mr-2 h-5 w-5" />
              View Presentation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
