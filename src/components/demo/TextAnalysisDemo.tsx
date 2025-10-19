import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { analyzeSocialNetwork, SocialNetworkAnalysis } from "@/lib/socialNetworkAnalysis";
import { SocialNetworkResults } from "./SocialNetworkResults";
import { SocialNetworkGraph } from "./SocialNetworkGraph";

const EXAMPLE_DATA = `user,post
alice,"Climate change is real and we must act now! @bob"
bob,"Totally agree with @alice, renewable energy is key!"
carol,"Solar power is growing faster than ever. #renewable"
dave,"I love how green tech is helping the planet."
eve,"@bob I think electric vehicles are the future!"
frank,"Why nobody talks about nuclear energy? @carol"`;

export const TextAnalysisDemo = () => {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<SocialNetworkAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    if (!text.trim()) {
      toast.error("Please enter dataset to analyze");
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      try {
        const results = analyzeSocialNetwork(text);
        setAnalysis(results);
        toast.success("Social network analysis complete!");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Analysis failed");
      } finally {
        setIsAnalyzing(false);
      }
    }, 500);
  };

  const loadExample = () => {
    setText(EXAMPLE_DATA);
    toast.success("Example dataset loaded!");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-accent" />
            Social Network Text Mining Demo
          </CardTitle>
          <CardDescription>
            Enter social media posts (user,post format) to analyze sentiment, mentions, and network connections
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Dataset Input</label>
            <Textarea
              placeholder="Enter your dataset in CSV format:&#10;user,post&#10;alice,&quot;Hello @bob! This is great!&quot;&#10;bob,&quot;Thanks @alice!&quot;"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              className="resize-none font-mono text-xs"
            />
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleAnalyze} 
              disabled={isAnalyzing}
              size="lg"
              className="flex-1 bg-gradient-primary hover:opacity-90 transition-opacity"
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Network"}
            </Button>
            <Button 
              onClick={loadExample}
              variant="outline"
              size="lg"
            >
              Load Example
            </Button>
          </div>
        </CardContent>
      </Card>

      {analysis && (
        <>
          <SocialNetworkResults analysis={analysis} />
          <SocialNetworkGraph analysis={analysis} />
        </>
      )}
    </div>
  );
};
