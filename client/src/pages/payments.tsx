import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { PaymentMethodsChart } from "@/components/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, DollarSign, TrendingUp, Users } from "lucide-react";

export default function Payments() {
  const { toast } = useToast();
  
  const [stripeConfig, setStripeConfig] = useState({
    publishableKey: "",
    secretKey: "",
    enabled: true,
  });

  const [paypalConfig, setPaypalConfig] = useState({
    clientId: "",
    clientSecret: "",
    enabled: false,
  });

  const [paymentSettings, setPaymentSettings] = useState({
    currency: "usd",
    mode: "test",
    transactionFee: "2.9",
    minimumAmount: "10.00",
  });

  const { data: paymentStats } = useQuery({
    queryKey: ["/api/payment-stats"],
    retry: false,
  });

  // Mock data for payment methods chart
  const paymentMethodsData = {
    labels: ["Stripe", "PayPal", "Apple Pay", "Google Pay"],
    datasets: [{
      data: [45, 25, 20, 10],
      backgroundColor: ["#1976d2", "#ff9800", "#4caf50", "#f44336"]
    }]
  };

  // Mock recent transactions
  const recentTransactions = [
    {
      id: "1",
      amount: "$334.98",
      method: "Stripe Payment",
      status: "success",
      time: "2 mins ago",
      icon: CreditCard,
      iconColor: "bg-green-100 text-green-600"
    },
    {
      id: "2", 
      amount: "$89.50",
      method: "PayPal Payment",
      status: "success", 
      time: "15 mins ago",
      icon: CreditCard,
      iconColor: "bg-blue-100 text-blue-600"
    },
    {
      id: "3",
      amount: "$1,299.99",
      method: "Stripe Payment",
      status: "failed",
      time: "1 hour ago", 
      icon: CreditCard,
      iconColor: "bg-red-100 text-red-600"
    },
  ];

  const handleStripeUpdate = () => {
    toast({
      title: "Success",
      description: "Stripe configuration updated successfully",
    });
  };

  const handlePayPalUpdate = () => {
    toast({
      title: "Success", 
      description: "PayPal configuration updated successfully",
    });
  };

  const handleSettingsUpdate = () => {
    toast({
      title: "Success",
      description: "Payment settings updated successfully",
    });
  };

  const getStatusColor = (status: string) => {
    return status === "success" ? "text-green-600" : "text-red-600";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 lg:pl-64 overflow-auto">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center" data-testid="page-title">
              <CreditCard className="mr-3 h-6 w-6" />
              Payment Gateway Integration
            </h1>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            {/* Payment Gateway Setup */}
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Gateway Configuration</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Stripe Integration */}
                <Card className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-blue-500 rounded-lg flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-white" />
                        </div>
                        <div className="ml-3">
                          <h4 className="text-sm font-medium text-gray-900">Stripe</h4>
                          <p className="text-sm text-gray-500">Credit cards, digital wallets</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={stripeConfig.enabled}
                          onCheckedChange={(enabled) => setStripeConfig({ ...stripeConfig, enabled })}
                          data-testid="switch-stripe-enabled"
                        />
                        <span className={`text-sm ${stripeConfig.enabled ? 'text-green-600' : 'text-gray-500'}`}>
                          {stripeConfig.enabled ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="stripe-publishable">Publishable Key</Label>
                        <Input
                          id="stripe-publishable"
                          type="text"
                          value={stripeConfig.publishableKey}
                          onChange={(e) => setStripeConfig({ ...stripeConfig, publishableKey: e.target.value })}
                          placeholder="pk_test_..."
                          data-testid="input-stripe-publishable"
                        />
                      </div>
                      <div>
                        <Label htmlFor="stripe-secret">Secret Key</Label>
                        <Input
                          id="stripe-secret"
                          type="password"
                          value={stripeConfig.secretKey}
                          onChange={(e) => setStripeConfig({ ...stripeConfig, secretKey: e.target.value })}
                          placeholder="sk_test_..."
                          data-testid="input-stripe-secret"
                        />
                      </div>
                      <Button 
                        className="w-full" 
                        onClick={handleStripeUpdate}
                        data-testid="button-update-stripe"
                      >
                        Update Configuration
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* PayPal Integration */}
                <Card className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-white" />
                        </div>
                        <div className="ml-3">
                          <h4 className="text-sm font-medium text-gray-900">PayPal</h4>
                          <p className="text-sm text-gray-500">PayPal payments</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={paypalConfig.enabled}
                          onCheckedChange={(enabled) => setPaypalConfig({ ...paypalConfig, enabled })}
                          data-testid="switch-paypal-enabled"
                        />
                        <span className={`text-sm ${paypalConfig.enabled ? 'text-green-600' : 'text-gray-500'}`}>
                          {paypalConfig.enabled ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="paypal-client-id">Client ID</Label>
                        <Input
                          id="paypal-client-id"
                          type="text"
                          value={paypalConfig.clientId}
                          onChange={(e) => setPaypalConfig({ ...paypalConfig, clientId: e.target.value })}
                          placeholder="Your PayPal Client ID"
                          data-testid="input-paypal-client-id"
                        />
                      </div>
                      <div>
                        <Label htmlFor="paypal-client-secret">Client Secret</Label>
                        <Input
                          id="paypal-client-secret"
                          type="password"
                          value={paypalConfig.clientSecret}
                          onChange={(e) => setPaypalConfig({ ...paypalConfig, clientSecret: e.target.value })}
                          placeholder="Your PayPal Client Secret"
                          data-testid="input-paypal-client-secret"
                        />
                      </div>
                      <Button 
                        className="w-full"
                        variant={paypalConfig.enabled ? "default" : "secondary"}
                        onClick={handlePayPalUpdate}
                        data-testid="button-update-paypal"
                      >
                        {paypalConfig.enabled ? "Update Configuration" : "Configure PayPal"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Payment Analytics */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Payment Methods Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Payment Methods Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <PaymentMethodsChart data={paymentMethodsData} />
                  </div>
                </CardContent>
              </Card>

              {/* Recent Transactions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="mr-2 h-5 w-5" />
                    Recent Transactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentTransactions.map((transaction) => {
                      const Icon = transaction.icon;
                      return (
                        <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                          <div className="flex items-center">
                            <div className={`h-8 w-8 ${transaction.iconColor} rounded-full flex items-center justify-center`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900" data-testid={`transaction-amount-${transaction.id}`}>
                                {transaction.amount}
                              </div>
                              <div className="text-sm text-gray-500" data-testid={`transaction-method-${transaction.id}`}>
                                {transaction.method}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-medium ${getStatusColor(transaction.status)}`} data-testid={`transaction-status-${transaction.id}`}>
                              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                            </div>
                            <div className="text-sm text-gray-500" data-testid={`transaction-time-${transaction.id}`}>
                              {transaction.time}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Settings */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select 
                      value={paymentSettings.currency}
                      onValueChange={(value) => setPaymentSettings({ ...paymentSettings, currency: value })}
                    >
                      <SelectTrigger data-testid="select-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="usd">USD - US Dollar</SelectItem>
                        <SelectItem value="eur">EUR - Euro</SelectItem>
                        <SelectItem value="gbp">GBP - British Pound</SelectItem>
                        <SelectItem value="cad">CAD - Canadian Dollar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="mode">Payment Mode</Label>
                    <Select
                      value={paymentSettings.mode}
                      onValueChange={(value) => setPaymentSettings({ ...paymentSettings, mode: value })}
                    >
                      <SelectTrigger data-testid="select-payment-mode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="test">Test Mode</SelectItem>
                        <SelectItem value="live">Live Mode</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="transaction-fee">Transaction Fee (%)</Label>
                    <Input
                      id="transaction-fee"
                      type="number"
                      step="0.01"
                      value={paymentSettings.transactionFee}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, transactionFee: e.target.value })}
                      placeholder="2.9"
                      data-testid="input-transaction-fee"
                    />
                  </div>
                  <div>
                    <Label htmlFor="minimum-amount">Minimum Order Amount</Label>
                    <Input
                      id="minimum-amount"
                      type="number"
                      step="0.01"
                      value={paymentSettings.minimumAmount}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, minimumAmount: e.target.value })}
                      placeholder="10.00"
                      data-testid="input-minimum-amount"
                    />
                  </div>
                </div>
                <div className="mt-6">
                  <Button onClick={handleSettingsUpdate} data-testid="button-save-settings">
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
