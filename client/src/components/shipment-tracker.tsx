import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, Truck, Ship, Building, Package } from "lucide-react";

interface ShipmentStage {
  stage: string;
  agentId: string | null;
  timestamp: string;
  notes: string;
  completed: boolean;
}

interface ShipmentTrackerProps {
  trackingNumber: string;
  currentStatus: string;
  stages: ShipmentStage[];
  estimatedDelivery: string;
}

export default function ShipmentTracker({ 
  trackingNumber, 
  currentStatus, 
  stages, 
  estimatedDelivery 
}: ShipmentTrackerProps) {
  const shipmentStages = [
    { 
      id: "supplier_to_overseas_custom", 
      name: "Supplier", 
      icon: Package,
      description: "Product shipped from supplier"
    },
    { 
      id: "overseas_custom_to_shipping", 
      name: "Overseas Customs", 
      icon: Building,
      description: "Customs clearance at origin"
    },
    { 
      id: "overseas_shipping_to_shipping_company", 
      name: "Overseas Shipping", 
      icon: Truck,
      description: "Local transport to shipping company"
    },
    { 
      id: "shipping_company_to_destination_custom", 
      name: "Shipping Company", 
      icon: Ship,
      description: "International freight transport"
    },
    { 
      id: "destination_custom_to_shipping", 
      name: "Destination Customs", 
      icon: Building,
      description: "Customs clearance at destination"
    },
    { 
      id: "destination_shipping_to_partner", 
      name: "Local Shipping", 
      icon: Truck,
      description: "Local delivery transport"
    },
    { 
      id: "partner_to_buyer", 
      name: "Final Delivery", 
      icon: Package,
      description: "Last mile delivery to buyer"
    },
  ];

  const getStageIndex = (stageId: string) => {
    return shipmentStages.findIndex(s => s.id === stageId);
  };

  const currentStageIndex = getStageIndex(currentStatus);

  const getStageStatus = (index: number) => {
    if (index < currentStageIndex) return "completed";
    if (index === currentStageIndex) return "current";
    return "pending";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success text-success-foreground";
      case "current":
        return "bg-warning text-warning-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Tracking: {trackingNumber}</CardTitle>
            <p className="text-muted-foreground">Current Status: {currentStatus.replace(/_/g, ' ')}</p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(currentStageIndex < shipmentStages.length - 1 ? "current" : "completed")}>
              {currentStageIndex < shipmentStages.length - 1 ? "In Transit" : "Delivered"}
            </Badge>
            <p className="text-sm text-muted-foreground mt-1">ETA: {estimatedDelivery}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Progress Line */}
        <div className="relative mb-8">
          <div className="absolute top-6 left-8 right-8 h-0.5 bg-border"></div>
          <div 
            className="absolute top-6 left-8 h-0.5 bg-success transition-all duration-500"
            style={{ width: `${(currentStageIndex / (shipmentStages.length - 1)) * 100}%` }}
          />

          {/* Progress Steps */}
          <div className="relative flex justify-between">
            {shipmentStages.map((stage, index) => {
              const status = getStageStatus(index);
              const IconComponent = stage.icon;
              const stageData = stages.find(s => s.stage === stage.id);

              return (
                <div key={stage.id} className="flex flex-col items-center" data-testid={`stage-${stage.id}`}>
                  <div className={`w-12 h-12 border-4 border-background rounded-full flex items-center justify-center mb-3 ${
                    status === "completed" ? "bg-success" :
                    status === "current" ? "bg-warning" : "bg-muted"
                  }`}>
                    {status === "completed" ? (
                      <CheckCircle className="w-5 h-5 text-success-foreground" />
                    ) : (
                      <IconComponent className={`w-5 h-5 ${
                        status === "current" ? "text-warning-foreground" : "text-muted-foreground"
                      }`} />
                    )}
                  </div>
                  <div className="text-center max-w-24">
                    <p className={`text-sm font-medium mb-1 ${
                      status === "pending" ? "text-muted-foreground" : "text-foreground"
                    }`}>
                      {stage.name}
                    </p>
                    {stageData && (
                      <>
                        <p className="text-xs text-muted-foreground">
                          {new Date(stageData.timestamp).toLocaleDateString()}
                        </p>
                        <p className={`text-xs ${
                          status === "completed" ? "text-success" :
                          status === "current" ? "text-warning" : "text-muted-foreground"
                        }`}>
                          {status === "completed" ? "Completed" :
                           status === "current" ? "In Progress" : "Pending"}
                        </p>
                      </>
                    )}
                    {!stageData && status === "pending" && (
                      <p className="text-xs text-muted-foreground">Pending</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stage Details */}
        {stages.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Shipment History</h4>
            <div className="space-y-3">
              {stages.map((stage, index) => {
                const stageInfo = shipmentStages.find(s => s.id === stage.stage);
                return (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-secondary rounded-lg">
                    <div className="w-2 h-2 bg-success rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium text-foreground">{stageInfo?.name || stage.stage}</h5>
                        <span className="text-xs text-muted-foreground">
                          {new Date(stage.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {stage.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{stage.notes}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
