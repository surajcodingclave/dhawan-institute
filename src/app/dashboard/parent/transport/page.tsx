'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTransportStore } from '@/lib/stores/transport-store';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { Bus, MapPin, Phone, User, Clock, Navigation } from 'lucide-react';

export default function ParentTransportPage() {
  const routes = useTransportStore((s) => s.routes);
  const { children } = useCurrentFamily();
  const route = children.length ? routes.find((candidate) => (candidate as typeof candidate & { studentIds?: string[] }).studentIds?.some((id) => children.some((child) => child.id === id))) : undefined;

  if (!route) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Transport Details</h1>
        <p className="text-muted-foreground">No transport route on file.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transport Details</h1>
        <p className="text-muted-foreground">Institute bus route and tracking information</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="h-16 w-16 rounded-lg bg-yellow-100 flex items-center justify-center shrink-0">
              <Bus className="h-8 w-8 text-yellow-700" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold">Route 1 - {route.routeName}</h2>
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              </div>
              <p className="text-muted-foreground text-sm mt-1">
                Vehicle: <span className="font-semibold">{route.vehicleNo}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                {route.totalStudents} students on this route
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              Driver &amp; Conductor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{route.driverName}</p>
                  <p className="text-sm text-muted-foreground">Driver</p>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{route.driverPhone}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <User className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{route.conductorName}</p>
                  <p className="text-sm text-muted-foreground">Conductor</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Route Stops
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {route.stops.map((stop, idx) => (
                <div key={idx} className="flex gap-3 pb-4 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-green-500 text-white'
                          : idx === route.stops.length - 1
                          ? 'bg-red-500 text-white'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      <span className="text-xs font-bold">{idx + 1}</span>
                    </div>
                    {idx < route.stops.length - 1 && (
                      <div className="w-0.5 flex-1 bg-gray-200 my-1" />
                    )}
                  </div>
                  <div className="flex-1 flex items-center justify-between pb-2">
                    <div>
                      <p className="text-sm font-medium">{stop.name}</p>
                      {idx === 0 && (
                        <Badge variant="outline" className="text-[10px] text-green-600 border-green-200 mt-0.5">
                          Starting Point
                        </Badge>
                      )}
                      {idx === route.stops.length - 1 && (
                        <Badge variant="outline" className="text-[10px] text-red-600 border-red-200 mt-0.5">
                          Destination
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {stop.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Navigation className="h-4 w-4" />
            Live Route Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border bg-muted/30 p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">On Route</Badge>
              <Badge variant="outline">{route.vehicleNo}</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border bg-background p-4">
                <p className="text-xs text-muted-foreground">Current / next stop</p>
                <p className="text-sm font-semibold mt-1">{route.stops[1]?.name ?? route.stops[0]?.name}</p>
                <p className="text-xs text-muted-foreground mt-1">Scheduled {route.stops[1]?.time ?? route.stops[0]?.time}</p>
              </div>
              <div className="rounded-lg border bg-background p-4">
                <p className="text-xs text-muted-foreground">Driver contact</p>
                <p className="text-sm font-semibold mt-1">{route.driverName}</p>
                <p className="text-xs text-muted-foreground mt-1">{route.driverPhone}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Status updates from the school transport schedule. GPS map overlay appears when vehicle trackers are linked.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
