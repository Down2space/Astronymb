import * as Astronomy from 'astronomy-engine';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, deleteUser, sendPasswordResetEmail, updateProfile, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, addDoc, arrayUnion, arrayRemove, onSnapshot, serverTimestamp, runTransaction } from 'firebase/firestore';
import { LocalNotifications } from '@capacitor/local-notifications';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Geolocation } from '@capacitor/geolocation';
window.CapGeo = Geolocation;
import { Capacitor, CapacitorHttp } from '@capacitor/core';
window.CapHttp = CapacitorHttp;
window.CapNative = Capacitor.isNativePlatform();
import { FIREBASE_CONFIG } from './firebase-config.js';
window.Astronomy = Astronomy;

import { CapacitorUpdater } from '@capgo/capacitor-updater';
window.CapUpd = CapacitorUpdater;
