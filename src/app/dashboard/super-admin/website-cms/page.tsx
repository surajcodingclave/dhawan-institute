'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useWebsiteStore } from '@/lib/stores/website-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import type { Announcement } from '@/data/announcements';
import { Pencil, Plus, Trash2, ImageIcon } from 'lucide-react';

const CATEGORIES: Announcement['category'][] = ['Academic', 'Event', 'Holiday', 'General'];
const PRIORITIES: Announcement['priority'][] = ['High', 'Medium', 'Low'];
const AUDIENCES: Announcement['audience'][] = ['All', 'Teachers', 'Students', 'Parents'];

const emptyAnnouncement = {
  title: '',
  content: '',
  category: 'General' as Announcement['category'],
  priority: 'Medium' as Announcement['priority'],
  audience: 'All' as Announcement['audience'],
};

export default function WebsiteCMSPage() {
  const content = useWebsiteStore((s) => s.content);
  const updateContent = useWebsiteStore((s) => s.updateContent);
  const addGalleryItem = useWebsiteStore((s) => s.addGalleryItem);
  const removeGalleryItem = useWebsiteStore((s) => s.removeGalleryItem);

  const announcements = useAnnouncementsStore((s) => s.announcements);
  const addAnnouncement = useAnnouncementsStore((s) => s.addAnnouncement);
  const updateAnnouncement = useAnnouncementsStore((s) => s.updateAnnouncement);
  const removeAnnouncement = useAnnouncementsStore((s) => s.removeAnnouncement);

  const [heroTitle, setHeroTitle] = useState(content.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(content.heroSubtitle);
  const [studentsCount, setStudentsCount] = useState(content.stats[0]?.value ?? '');
  const [teachersCount, setTeachersCount] = useState(content.stats[1]?.value ?? '');
  const [yearsCount, setYearsCount] = useState(content.stats[2]?.value ?? '');

  const [aboutTitle, setAboutTitle] = useState(content.aboutTitle);
  const [aboutP1, setAboutP1] = useState(content.aboutP1);
  const [aboutP2, setAboutP2] = useState(content.aboutP2);
  const [mission, setMission] = useState(content.mission);
  const [principalName, setPrincipalName] = useState(content.principalName);
  const [principalTitle, setPrincipalTitle] = useState(content.principalTitle);

  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement);

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryUrl, setGalleryUrl] = useState('');
  const [galleryAlt, setGalleryAlt] = useState('');

  useEffect(() => {
    const apply = () => {
      const c = useWebsiteStore.getState().content;
      setHeroTitle(c.heroTitle);
      setHeroSubtitle(c.heroSubtitle);
      setStudentsCount(c.stats[0]?.value ?? '');
      setTeachersCount(c.stats[1]?.value ?? '');
      setYearsCount(c.stats[2]?.value ?? '');
      setAboutTitle(c.aboutTitle);
      setAboutP1(c.aboutP1);
      setAboutP2(c.aboutP2);
      setMission(c.mission);
      setPrincipalName(c.principalName);
      setPrincipalTitle(c.principalTitle);
    };
    apply();
    return useWebsiteStore.persist.onFinishHydration(apply);
  }, []);

  function saveHome() {
    const stats = content.stats.map((stat, index) => {
      if (index === 0) return { ...stat, value: studentsCount };
      if (index === 1) return { ...stat, value: teachersCount };
      if (index === 2) return { ...stat, value: yearsCount };
      return stat;
    });
    updateContent({ heroTitle, heroSubtitle, stats });
    toast.success('Home page saved');
  }

  function saveAbout() {
    updateContent({
      aboutTitle,
      aboutP1,
      aboutP2,
      mission,
      principalName,
      principalTitle,
    });
    toast.success('About page saved');
  }

  function openAddAnnouncement() {
    setEditingId(null);
    setAnnouncementForm(emptyAnnouncement);
    setAnnouncementOpen(true);
  }

  function openEditAnnouncement(item: Announcement) {
    setEditingId(item.id);
    setAnnouncementForm({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
      audience: item.audience,
    });
    setAnnouncementOpen(true);
  }

  function saveAnnouncement() {
    if (!announcementForm.title.trim() || !announcementForm.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    if (editingId) {
      updateAnnouncement(editingId, announcementForm);
      toast.success('Announcement updated');
    } else {
      addAnnouncement(announcementForm);
      toast.success('Announcement added');
    }
    setAnnouncementOpen(false);
  }

  function saveGalleryItem() {
    if (!galleryUrl.trim()) {
      toast.error('Image URL is required');
      return;
    }
    addGalleryItem({
      src: galleryUrl.trim(),
      alt: galleryAlt.trim() || 'Gallery image',
    });
    toast.success('Gallery image added');
    setGalleryOpen(false);
    setGalleryUrl('');
    setGalleryAlt('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Website CMS</h1>
        <p className="text-muted-foreground">Manage website content and pages</p>
      </div>

      <Tabs defaultValue={0}>
        <TabsList>
          <TabsTrigger value={0}>Home Page</TabsTrigger>
          <TabsTrigger value={1}>About</TabsTrigger>
          <TabsTrigger value={2}>Announcements</TabsTrigger>
          <TabsTrigger value={3}>Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value={0}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Home Page Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Hero Title</Label>
                  <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Hero Subtitle</Label>
                  <Input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Students Count (Display)</Label>
                  <Input value={studentsCount} onChange={(e) => setStudentsCount(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Teachers Count (Display)</Label>
                  <Input value={teachersCount} onChange={(e) => setTeachersCount(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Years of Excellence (Display)</Label>
                  <Input value={yearsCount} onChange={(e) => setYearsCount(e.target.value)} />
                </div>
              </div>
              <Button onClick={saveHome}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={1}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About Page</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>About Title</Label>
                <Input value={aboutTitle} onChange={(e) => setAboutTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>About Content</Label>
                <Textarea rows={5} value={aboutP1} onChange={(e) => setAboutP1(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>About Content (continued)</Label>
                <Textarea rows={5} value={aboutP2} onChange={(e) => setAboutP2(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Mission Statement</Label>
                <Textarea rows={4} value={mission} onChange={(e) => setMission(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Principal Name</Label>
                  <Input value={principalName} onChange={(e) => setPrincipalName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Principal Title</Label>
                  <Input value={principalTitle} onChange={(e) => setPrincipalTitle(e.target.value)} />
                </div>
              </div>
              <Button onClick={saveAbout}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={2}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Announcements</CardTitle>
              <Button onClick={openAddAnnouncement}>
                <Plus className="h-4 w-4 mr-2" />
                Add Announcement
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {announcements.length === 0 && (
                  <p className="text-sm text-muted-foreground">No announcements yet.</p>
                )}
                {announcements.map((ann) => (
                  <div key={ann.id} className="flex items-start justify-between gap-4 py-3 border-b last:border-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium">{ann.title}</p>
                        <Badge
                          variant="secondary"
                          className={
                            ann.priority === 'High'
                              ? 'bg-red-50 text-red-700'
                              : ann.priority === 'Medium'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-green-50 text-green-700'
                          }
                        >
                          {ann.priority}
                        </Badge>
                        <Badge variant="secondary">{ann.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {ann.date} | Audience: {ann.audience}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => openEditAnnouncement(ann)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          removeAnnouncement(ann.id);
                          toast.success('Announcement deleted');
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={3}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Gallery</CardTitle>
              <Button
                onClick={() => {
                  setGalleryUrl('');
                  setGalleryAlt('');
                  setGalleryOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Image
              </Button>
            </CardHeader>
            <CardContent>
              {content.gallery.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-12">
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No gallery images yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {content.gallery.map((item) => (
                    <div key={item.id} className="group relative overflow-hidden rounded-lg border">
                      <img src={item.src} alt={item.alt} className="aspect-video w-full object-cover" />
                      <p className="truncate px-2 py-1.5 text-xs text-muted-foreground">{item.alt}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/90"
                        onClick={() => {
                          removeGalleryItem(item.id);
                          toast.success('Image removed');
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={announcementOpen} onOpenChange={setAnnouncementOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Announcement' : 'Add Announcement'}</DialogTitle>
            <DialogDescription>Title, content, category, priority, and audience are saved to the announcements store.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                rows={5}
                value={announcementForm.content}
                onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, content: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={announcementForm.category}
                  onValueChange={(v) => {
                    if (!v) return;
                    setAnnouncementForm((prev) => ({ ...prev, category: v as Announcement['category'] }));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={announcementForm.priority}
                  onValueChange={(v) => {
                    if (!v) return;
                    setAnnouncementForm((prev) => ({ ...prev, priority: v as Announcement['priority'] }));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Audience</Label>
                <Select
                  value={announcementForm.audience}
                  onValueChange={(v) => {
                    if (!v) return;
                    setAnnouncementForm((prev) => ({ ...prev, audience: v as Announcement['audience'] }));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AUDIENCES.map((a) => (
                      <SelectItem key={a} value={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAnnouncementOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveAnnouncement}>{editingId ? 'Save Changes' : 'Add Announcement'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Gallery Image</DialogTitle>
            <DialogDescription>Add an image by URL. Alt text is shown as the caption.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input
                placeholder="/images/events/annual-day.png"
                value={galleryUrl}
                onChange={(e) => setGalleryUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Alt text</Label>
              <Input
                placeholder="Annual Day"
                value={galleryAlt}
                onChange={(e) => setGalleryAlt(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGalleryOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveGalleryItem}>Add Image</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
