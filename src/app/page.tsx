"use client"

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateFinancialInsights, type GenerateFinancialInsightsInput, type GenerateFinancialInsightsOutput } from '@/ai/flows/generate-financial-insights';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Calculator, RotateCcw, Sparkles, Wallet, TrendingUp, Target, Lightbulb } from 'lucide-react';

// Schema for form validation
const formSchema = z.object({
  monthlyInvestment: z.coerce.number().min(500, "Minimum investment is 500."),
  investmentPeriod: z.coerce.number().min(1, "Minimum period is 1 year.").max(50, "Maximum period is 50 years."),
  expectedAnnualReturns: z.coerce.number().min(1, "Minimum return is 1%.").max(50, "Maximum return is 50%."),
  adjustForInflation: z.enum(["yes", "no"]),
});

type FormValues = z.infer<typeof formSchema>;

type CalculationResult = {
  totalInvestment: number;
  maturityValue: number;
  totalInterest: number;
};

export default function Home() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [insights, setInsights] = useState<GenerateFinancialInsightsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      monthlyInvestment: 10000,
      investmentPeriod: 10,
      expectedAnnualReturns: 12,
      adjustForInflation: "no",
    },
  });

  const handleCalculate: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    setInsights(null);

    // SIP Calculation
    const P = data.monthlyInvestment;
    const n = data.investmentPeriod * 12; // months
    const i = data.expectedAnnualReturns / 100 / 12; // monthly interest rate
    
    // Future Value formula: M = P * ({[1 + i]^n - 1} / i) * (1 + i)
    const maturityValue = P * ( (Math.pow(1 + i, n) - 1) / i ) * (1 + i);
    const totalInvestment = P * n;
    const totalInterest = maturityValue - totalInvestment;
    
    setTimeout(() => {
        setResult({
            totalInvestment,
            maturityValue,
            totalInterest,
        });
    }, 500);

    // AI Insights
    try {
        const aiInput: GenerateFinancialInsightsInput = {
            ...data,
            adjustForInflation: data.adjustForInflation === 'yes',
        };
        const aiResult = await generateFinancialInsights(aiInput);
        setInsights(aiResult);
    } catch (error) {
        console.error("Error generating financial insights:", error);
        toast({
            variant: "destructive",
            title: "AI Error",
            description: "Could not generate financial advice. Please try again.",
        });
    } finally {
        setIsLoading(false);
    }
  };

  const handleReset = () => {
    form.reset();
    setResult(null);
    setInsights(null);
    setIsLoading(false);
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  return (
    <main className="container mx-auto p-4 sm:p-8">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center gap-2 mb-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent text-transparent bg-clip-text">
              SIP Fun Calculator
            </h1>
        </div>
        <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
          Plan your investments with our simple calculator and get smart, AI-powered financial advice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <Card className="lg:col-span-2 shadow-lg hover:shadow-2xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Calculator className="h-6 w-6" />
              Your Investment Plan
            </CardTitle>
            <CardDescription>
              Enter your details to get started.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCalculate)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="monthlyInvestment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Investment (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 10000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="investmentPeriod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Investment Period (Years)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expectedAnnualReturns"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expected Annual Returns (%)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="adjustForInflation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Adjust for Inflation?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="no">No</SelectItem>
                          <SelectItem value="yes">Yes</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-4 pt-4">
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                        Calculating...
                      </>
                    ) : (
                      <>
                        <Calculator className="mr-2 h-4 w-4" />
                        Calculate
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleReset} disabled={isLoading}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                     Reset
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-8">
            {isLoading && !result && (
                <>
                <Card className="shadow-lg">
                    <CardHeader>
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-32 mt-2" />
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[...Array(3)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                            <Skeleton className="h-5 w-24" />
                            </CardHeader>
                            <CardContent>
                            <Skeleton className="h-8 w-32" />
                            </CardContent>
                        </Card>
                        ))}
                    </CardContent>
                </Card>
                 <Card className="shadow-lg">
                    <CardHeader>
                        <Skeleton className="h-6 w-48" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </CardContent>
                </Card>
                </>
            )}

            {!isLoading && !result && (
                <Card className="flex flex-col items-center justify-center text-center p-12 shadow-lg min-h-[400px]">
                    <Sparkles className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold">Ready to see your future?</h3>
                    <p className="text-muted-foreground mt-2">
                        Fill in your investment details and hit 'Calculate' to reveal your potential wealth and get some smart advice!
                    </p>
                </Card>
            )}

            {result && (
              <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
                <Card className="shadow-lg mb-8">
                    <CardHeader>
                        <CardTitle className="text-2xl">Your Wealth Projection</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-primary/10">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Invested Amount</CardTitle>
                                <Wallet className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(result.totalInvestment)}</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-accent/20">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Estimated Returns</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(result.totalInterest)}</div>
                            </CardContent>
                        </Card>
                         <Card className="bg-primary/20">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                                <Target className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(result.maturityValue)}</div>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>

                {insights ? (
                    <Card className="shadow-lg animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-2xl">
                                <Lightbulb className="h-6 w-6 text-yellow-400" />
                                Smart Advice
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-line">{insights.financialInsights}</p>
                        </CardContent>
                    </Card>
                ) : (
                     <Card className="shadow-lg">
                        <CardHeader>
                            <Skeleton className="h-6 w-48" />
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                        </CardContent>
                    </Card>
                )}
              </div>
            )}
        </div>
      </div>
    </main>
  );
}
