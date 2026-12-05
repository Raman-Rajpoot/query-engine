export interface LLMProvider {
  
    


  generateText(prompt: string, options?: any): Promise<string>;
 
}