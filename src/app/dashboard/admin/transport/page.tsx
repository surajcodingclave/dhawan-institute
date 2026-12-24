'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useTransportStore } from '@/lib/stores/transport-store';
import type { Route } from '@/data/transport';
import { Bus, MapPin, Users, Phone, Plus, Eye, Pencil, Trash2, Clock, User, Navigation } from 'lucide-react';

const emptyStops = [
  { name: '', time: '' },
  { name: '', time: '' },
  { name: '', time: '' },
  { name: '', time: '' },
];

export default function TransportPage() {
  const routes = useTransportStore((s) => s.routes);
  const addRoute = useTransportStore((s) => s.addRoute);
  const updateRoute = useTransportStore((s) => s.updateRoute);
  const removeRoute = useTransportStore((s) => s.removeRoute);

  const [viewRoute, setViewRoute] = useState<Route | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Route | null>(null);
  const [deleting, setDeleting] = useState<Route | null>(null);

  const [formRouteName, setFormRouteName] = useState('');
  const [formVehicleNo, setFormVehicleNo] = useState('');
  const [formDriverName, setFormDriverName] = useState('');
  const [formDriverPhone, setFormDriverPhone] = useState('');
  const [formConductor, setFormConductor] = useState('');
  const [formStops, setFormStops] = useState(emptyStops);

  const totalStudents = useMemo(() => routes.reduce((sum, r) => sum + r.totalStudents, 0), [routes]);
  const totalStops = useMemo(() => routes.reduce((sum, r) => sum + r.stops.length, 0), [routes]);

  const updateStop = (index: number, field: 'name' | 'time', value: string) => {
    setFormStops((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const resetAddForm = () => {
    setFormRouteName('');
    setFormVehicleNo('');
    setFormDriverName('');
    setFormDriverPhone('');
    setFormConductor('');
    setFormStops(emptyStops);
  };

  const openAdd = () => {
    setEditing(null);
    resetAddForm();
    setFormOpen(true);
  };

  const openEdit = (route: Route) => {
    setEditing(route);
    setFormRouteName(route.routeName);
    setFormVehicleNo(route.vehicleNo);
    setFormDriverName(route.driverName);
    setFormDriverPhone(route.driverPhone);
    setFormConductor(route.conductorName);
    const stops = route.stops.length
      ? [...route.stops]
      : emptyStops;
    while (stops.length < 4) stops.push({ name: '', time: '' });
    setFormStops(stops);
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!formRouteName.trim() || !formVehicleNo.trim()) {
      toast.error('Route name and vehicle number are required.');
      return;
    }
    const stops = formStops.filter((s) => s.name.trim());
    const payload = {
      routeName: formRouteName.trim(),
      vehicleNo: formVehicleNo.trim(),
      driverName: formDriverName.trim(),
      driverPhone: formDriverPhone.trim(),
      conductorName: formConductor.trim(),
      stops,
      totalStudents: editing?.totalStudents ?? 0,
    };
    if (editing) {
      updateRoute(editing.id, payload);
      toast.success(`Updated ${payload.routeName}`);
    } else {
      addRoute(payload);
      toast.success(`Added ${payload.routeName}`);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;
    removeRoute(deleting.id);
    toast.success(`Deleted ${deleting.routeName}`);
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transport</h1>
          <p className="text-muted-foreground">Institute transport routes, drivers, and student allocation</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Route
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Routes" value={routes.length} change="Active routes" icon={Bus} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard title="Total Vehicles" value={routes.length} change="All operational" changeType="positive" icon={Bus} iconColor="text-green-600" iconBg="bg-green-100" />
        <StatCard title="Total Students" value={totalStudents} change="Using transport" icon={Users} iconColor="text-purple-600" iconBg="bg-purple-100" />
        <StatCard title="Total Stops" value={totalStops} change="Across all routes" icon={MapPin} iconColor="text-orange-600" iconBg="bg-orange-100" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Routes Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route Name</TableHead>
                <TableHead>Vehicle No</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-center">Stops</TableHead>
                <TableHead className="text-center">Students</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.routeName}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{r.vehicleNo}</code>
                  </TableCell>
                  <TableCell>{r.driverName}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3 text-muted-foreground" />
                      {r.driverPhone}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline">{r.stops.length}</Badge>
                  </TableCell>
                  <TableCell className="text-center font-semibold">{r.totalStudents}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setViewRoute(r)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(r)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Navigation className="h-4 w-4" />
            Live Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border bg-muted/30 p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Route Active</Badge>
              <Badge variant="outline">{routes.length} routes on duty</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {routes.slice(0, 3).map((r) => (
                <div key={r.id} className="rounded-lg border bg-background p-3">
                  <p className="text-sm font-semibold">{r.routeName}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.vehicleNo}</p>
                  <p className="text-xs mt-2">
                    Next stop: <span className="font-medium">{r.stops[1]?.name ?? r.stops[0]?.name ?? '—'}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ETA {r.stops[1]?.time ?? r.stops[0]?.time ?? '—'} · {r.totalStudents} students
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Live status is calculated from active route schedules. Map overlay can be enabled when GPS hardware is linked in Settings.
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!viewRoute} onOpenChange={(open) => { if (!open) setViewRoute(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          {viewRoute && (
            <>
              <DialogHeader>
                <DialogTitle>{viewRoute.routeName}</DialogTitle>
                <DialogDescription>Route ID: {viewRoute.id}</DialogDescription>
              </DialogHeader>
              <div className="space-y-5 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Vehicle Number</p>
                    <p className="text-sm font-mono font-medium mt-0.5">{viewRoute.vehicleNo}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Total Students</p>
                    <p className="text-sm font-bold mt-0.5">{viewRoute.totalStudents}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Driver</p>
                      <p className="text-sm font-medium">{viewRoute.driverName}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3" /> {viewRoute.driverPhone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Conductor</p>
                      <p className="text-sm font-medium">{viewRoute.conductorName}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-3">Route Stops ({viewRoute.stops.length})</p>
                  <div className="space-y-0">
                    {viewRoute.stops.map((stop, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`h-3 w-3 rounded-full border-2 ${i === 0 ? 'bg-blue-500 border-blue-500' : i === viewRoute.stops.length - 1 ? 'bg-green-500 border-green-500' : 'bg-white border-blue-400'}`} />
                          {i < viewRoute.stops.length - 1 && <div className="w-0.5 h-8 bg-blue-200" />}
                        </div>
                        <div className="flex items-center justify-between flex-1 pb-3">
                          <p className="text-sm">{stop.name}</p>
                          <Badge variant="secondary" className="text-xs font-mono">
                            <Clock className="h-3 w-3 mr-1" />
                            {stop.time}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewRoute(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Route' : 'Add New Route'}</DialogTitle>
            <DialogDescription>Set up a bus route with driver and stop details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="route-name">Route Name</Label>
              <Input id="route-name" placeholder="e.g. Gomti Nagar - School" value={formRouteName} onChange={(e) => setFormRouteName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vehicle-no">Vehicle Number</Label>
              <Input id="vehicle-no" placeholder="e.g. UP 32 AT 1234" value={formVehicleNo} onChange={(e) => setFormVehicleNo(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="driver-name">Driver Name</Label>
                <Input id="driver-name" placeholder="Full name" value={formDriverName} onChange={(e) => setFormDriverName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="driver-phone">Driver Phone</Label>
                <Input id="driver-phone" placeholder="10-digit number" value={formDriverPhone} onChange={(e) => setFormDriverPhone(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="conductor">Conductor Name</Label>
              <Input id="conductor" placeholder="Full name" value={formConductor} onChange={(e) => setFormConductor(e.target.value)} />
            </div>

            <div className="space-y-3">
              <Label>Stops</Label>
              {formStops.map((stop, i) => (
                <div key={i} className="grid grid-cols-[1fr_120px] gap-2 items-center">
                  <Input
                    placeholder={`Stop ${i + 1} name`}
                    value={stop.name}
                    onChange={(e) => updateStop(i, 'name', e.target.value)}
                  />
                  <Input
                    placeholder="e.g. 7:00 AM"
                    value={stop.time}
                    onChange={(e) => updateStop(i, 'time', e.target.value)}
                  />
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground">Add pickup stop name and scheduled time</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>
              <Plus className="mr-2 h-4 w-4" />
              {editing ? 'Save Route' : 'Add Route'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Route</DialogTitle>
            <DialogDescription>Remove {deleting?.routeName} from transport routes.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
