
import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { Channel, Content, ImageStyle, ContentStructure } from '../types';

interface AppContextType {
  channels: Channel[];
  contents: Content[];
  imageStyles: ImageStyle[];
  contentStructures: ContentStructure[];
  addChannel: (channel: Channel) => void;
  updateChannel: (id: string, updates: Partial<Channel>) => void;
  deleteChannel: (id: string) => void;
  addContent: (content: Content) => void;
  updateContent: (id: string, updates: Partial<Content>) => void;
  addImageStyle: (style: ImageStyle) => void;
  updateImageStyle: (id: string, updates: Partial<ImageStyle>) => void;
  deleteImageStyle: (id: string) => void;
  addStructure: (structure: ContentStructure) => void;
  updateStructure: (id: string, updates: Partial<ContentStructure>) => void;
  deleteStructure: (id: string) => void;
  getChannel: (id: string) => Channel | undefined;
  getChannelContents: (channelId: string) => Content[];
  getStructure: (id: string) => ContentStructure | undefined;
  isLoading: boolean;
  exportData: () => void;
  importData: (jsonData: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Keys for LocalStorage
const STORAGE_KEYS = {
  CHANNELS: 'tubefactory_channels_v1',
  CONTENTS: 'tubefactory_contents_v1',
  STYLES: 'tubefactory_styles_v1',
  STRUCTURES: 'tubefactory_structures_v1'
};

export const AppProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [contents, setContents] = useState<Content[]>([]);
  const [imageStyles, setImageStyles] = useState<ImageStyle[]>([]);
  const [contentStructures, setContentStructures] = useState<ContentStructure[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Load Data from LocalStorage ---
  useEffect(() => {
    const loadLocalData = () => {
      try {
        const storedChannels = localStorage.getItem(STORAGE_KEYS.CHANNELS);
        const storedContents = localStorage.getItem(STORAGE_KEYS.CONTENTS);
        const storedStyles = localStorage.getItem(STORAGE_KEYS.STYLES);
        const storedStructures = localStorage.getItem(STORAGE_KEYS.STRUCTURES);

        if (storedChannels) setChannels(JSON.parse(storedChannels));
        if (storedContents) setContents(JSON.parse(storedContents));
        if (storedStyles) setImageStyles(JSON.parse(storedStyles));
        if (storedStructures) setContentStructures(JSON.parse(storedStructures));
      } catch (error) {
        console.error("Failed to load local data", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLocalData();
  }, []);

  // --- Persist Data Wrappers ---
  
  const saveToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // --- Channel Actions ---
  const addChannel = (channel: Channel) => {
    const newData = [...channels, channel];
    setChannels(newData);
    saveToStorage(STORAGE_KEYS.CHANNELS, newData);
  };

  const updateChannel = (id: string, updates: Partial<Channel>) => {
    const newData = channels.map(ch => ch.id === id ? { ...ch, ...updates } : ch);
    setChannels(newData);
    saveToStorage(STORAGE_KEYS.CHANNELS, newData);
  };

  const deleteChannel = (id: string) => {
    const newData = channels.filter(ch => ch.id !== id);
    setChannels(newData);
    saveToStorage(STORAGE_KEYS.CHANNELS, newData);
  };

  // --- Content Actions ---
  const addContent = (content: Content) => {
    const newData = [content, ...contents];
    setContents(newData);
    saveToStorage(STORAGE_KEYS.CONTENTS, newData);
  };

  const updateContent = (id: string, updates: Partial<Content>) => {
    const newData = contents.map(c => c.id === id ? { ...c, ...updates } : c);
    setContents(newData);
    saveToStorage(STORAGE_KEYS.CONTENTS, newData);
  };

  // --- Style Actions ---
  const addImageStyle = (style: ImageStyle) => {
    const newData = [...imageStyles, style];
    setImageStyles(newData);
    saveToStorage(STORAGE_KEYS.STYLES, newData);
  };

  const updateImageStyle = (id: string, updates: Partial<ImageStyle>) => {
    const newData = imageStyles.map(s => s.id === id ? { ...s, ...updates } : s);
    setImageStyles(newData);
    saveToStorage(STORAGE_KEYS.STYLES, newData);
  };

  const deleteImageStyle = (id: string) => {
    const newData = imageStyles.filter(s => s.id !== id);
    setImageStyles(newData);
    saveToStorage(STORAGE_KEYS.STYLES, newData);
  };

  // --- Structure Actions ---
  const addStructure = (structure: ContentStructure) => {
    const newData = [...contentStructures, structure];
    setContentStructures(newData);
    saveToStorage(STORAGE_KEYS.STRUCTURES, newData);
  };

  const updateStructure = (id: string, updates: Partial<ContentStructure>) => {
    const newData = contentStructures.map(s => s.id === id ? { ...s, ...updates } : s);
    setContentStructures(newData);
    saveToStorage(STORAGE_KEYS.STRUCTURES, newData);
  };

  const deleteStructure = (id: string) => {
    const newData = contentStructures.filter(s => s.id !== id);
    setContentStructures(newData);
    saveToStorage(STORAGE_KEYS.STRUCTURES, newData);
  };

  // --- Data Management ---
  const exportData = () => {
    const db = {
      channels,
      contents,
      imageStyles,
      contentStructures,
      version: 1,
      exportedAt: new Date().toISOString()
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `tubefactory_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importData = (jsonData: string) => {
    try {
      const db = JSON.parse(jsonData);
      if (db.channels) {
        setChannels(db.channels);
        saveToStorage(STORAGE_KEYS.CHANNELS, db.channels);
      }
      if (db.contents) {
        setContents(db.contents);
        saveToStorage(STORAGE_KEYS.CONTENTS, db.contents);
      }
      if (db.imageStyles) {
        setImageStyles(db.imageStyles);
        saveToStorage(STORAGE_KEYS.STYLES, db.imageStyles);
      }
      if (db.contentStructures) {
        setContentStructures(db.contentStructures);
        saveToStorage(STORAGE_KEYS.STRUCTURES, db.contentStructures);
      }
      alert("Data imported successfully!");
    } catch (e) {
      console.error("Import failed", e);
      alert("Failed to import data. Invalid JSON.");
    }
  };

  // --- Getters ---
  const getChannel = (id: string) => channels.find(c => c.id === id);
  
  const getChannelContents = (channelId: string) => {
    return contents
      .filter(c => c.channelId === channelId)
      .sort((a, b) => b.createdAt - a.createdAt);
  };

  const getStructure = (id: string) => contentStructures.find(s => s.id === id);

  return (
    <AppContext.Provider value={{
      channels,
      contents,
      imageStyles,
      contentStructures,
      addChannel,
      updateChannel,
      deleteChannel,
      addContent,
      updateContent,
      addImageStyle,
      updateImageStyle,
      deleteImageStyle,
      addStructure,
      updateStructure,
      deleteStructure,
      getChannel,
      getChannelContents,
      getStructure,
      isLoading,
      exportData,
      importData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
