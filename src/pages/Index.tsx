import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PresentationSection } from "@/components/PresentationSection";
import { TextAnalysisDemo } from "@/components/demo/TextAnalysisDemo";
import { BookOpen, Sparkles } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-primary bg-clip-text text-transparent">
              Text Mining Project Presentation
            </h1>
            <div className="space-y-1 text-muted-foreground">
              <p className="text-lg font-medium">Prakhar Srivastava</p>
              <p className="text-sm">Roll No: 205124067</p>
              <p className="text-lg font-medium">Prasad Sahil</p>
              <p className="text-sm">Roll No: 205124069</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="presentation" className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-12">
            <TabsTrigger value="presentation" className="text-base">
              <BookOpen className="h-4 w-4 mr-2" />
              Presentation
            </TabsTrigger>
            <TabsTrigger value="demo" className="text-base">
              <Sparkles className="h-4 w-4 mr-2" />
              Demo
            </TabsTrigger>
          </TabsList>

          <TabsContent value="presentation" className="space-y-6">
            <PresentationSection />
          </TabsContent>

          <TabsContent value="demo" className="space-y-6">
            <TextAnalysisDemo />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t bg-card">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            © 2025 Prakhar Srivastava | Text Mining Project
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
