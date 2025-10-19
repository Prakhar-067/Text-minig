import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, Presentation } from "lucide-react";
import { toast } from "sonner";

export const PresentationSection = () => {
  const handleDownload = async () => {
    try {
      const response = await fetch('/text_mining_presentation.pptx');
      if (!response.ok) {
        throw new Error('File not found');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Text_Mining_Presentation_Prakhar_Srivastava.pptx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Presentation downloaded successfully!");
    } catch (error) {
      console.error('Download error:', error);
      toast.error("Failed to download presentation. Please try again.");
    }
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
          <CardTitle className="text-2xl">Text Mining in Social Networks</CardTitle>
          <CardDescription className="text-base">
            Comprehensive presentation covering text mining concepts, techniques, and real-world applications in social media analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              This presentation explores text mining techniques applied to social networks, analyzing billions of posts to extract valuable insights.
            </p>
            <ul className="list-disc list-inside space-y-2 mt-4">
              <li><strong>Why this matters:</strong> Understanding the social media data explosion</li>
              <li><strong>What is Text Mining:</strong> Deriving high-quality information from unstructured text</li>
              <li><strong>The Pipeline:</strong> Data collection, pre-processing, analysis, visualization</li>
              <li><strong>Code Demonstration:</strong> Practical implementation examples</li>
              <li><strong>Real-World Applications:</strong> Industry use cases and impact</li>
              <li><strong>Future Outlook:</strong> Challenges and emerging trends</li>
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
