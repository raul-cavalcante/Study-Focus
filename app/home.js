import { StyleSheet, Text, TextInput, View, Platform, Pressable, ScrollView, ActivityIndicator, Alert, Keyboard, Button  } from 'react-native';
import {MaterialIcons} from '@expo/vector-icons'
import { signOut, getAuth } from 'firebase/auth';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from "react";
import { StatusBar } from 'expo-status-bar';
import { salvarMeta } from '../src/services/salvarMetas';
import { auth, db} from '../src/services/firebaseConfig'
import Slider from '@react-native-community/slider';


const statusBarHeigth = StatusBar.currentHeight
const KEY_GPT = process.env.KEY_GPT

export default function Home() {



  const handleMetas = async () => {
    await salvarMeta(travel)
  }

  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.replace('/auth/loginn');
  };


  const [meta, setMeta] = useState('')
  const [days, setDays] = useState(1)
  const [loaging, setLoading] = useState(false)
  const [travel, setTravel] = useState('')

  async function handleGenerate() {
    if(meta === '') {
      Alert.alert('ATENÇÃO!', ' Preencha sua meta')
      return
    }

    setLoading(true)
    Keyboard.dismiss()

    const prompt = `Crie mini metas diárias para atingir a meta principal: São ${days} e a meta principal é ${meta}`

    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${KEY_GPT}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.20,
        max_tokens: 500,
        top_p: 1,
      })
    })
    .then(response => response.json())
    .then((data) => {
      setTravel(data.choices[0].message.content)
    })
    .catch((error) => {
      console.log(error)
    })
    .finally(() => {
      setLoading(false)
    })
  }


  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent={true} backgroundColor='#F1F1F1'/>
      <Text style={styles.heading}>Crie suas tarefas diárias para atingir suas metas mensais</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Tarefas para uma meta:</Text>
        <TextInput 
          placeholder='Ex: blá blá blá'
          style={styles.input}
          value={meta}
          onChangeText={ (text) => setMeta(text)}
        />

        <Text style={styles.label}>Prazo da meta: <Text style={styles.days}> {days.toFixed(0)} </Text> dias</Text>
        <Slider
          style={{width: 200, height: 40}}
          minimumValue={1}
          maximumValue={30}
          minimumTrackTintColor="#000"
          maximumTrackTintColor="#000000"
          value={days}
          onValueChange={ (value) => setDays(value)}
        />
      </View>

      <Pressable style={styles.button} onPress={handleGenerate}>
        <Text style={styles.buttonText}>Gerar</Text>
        <MaterialIcons name='travel-explore' size={24} color={'#fff'}/>
      </Pressable>

      <ScrollView style={styles.containerScroll}>
        {loaging && (
          <View style={styles.content}>
            <Text style={styles.title}>Tarefas para sua meta</Text>
            <ActivityIndicator color={'#000'} size={'large'}/>
          </View>
        )}
        
        {travel && (
          <View style={styles.content}>
            <Text style={styles.title}>Tarefas para sua meta</Text>
            <Text>{travel}</Text>
          </View>
        )}
      </ScrollView>
      <Button title="Adicionar Meta" onPress={handleMetas} />
      <Button title="Logout" onPress={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    paddingTop: Platform.OS === 'android' ? statusBarHeigth : 54
  },
  form: {
    backgroundColor: '#fff',
    width: '90%',
    padding: 16,
    marginTop: 16,
    marginBottom: 8
  },
  label: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#94a3b8',
    padding: 8,
    fontSize: 16,
    marginBottom: 16
  },
  days: {
    backgroundColor: '#f1f1f1'
  },
  button: {
    backgroundColor: '#ff5656',
    width: '90%',
    borderRadius: 8,
    flexDirection: 'row',
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 18,
    color: 'fff',
    fontWeight: 'bold'
  },
  content: {
    backgroundColor: '#fff',
    padding: 16,
    width: '100%',
    marginTop: 16,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'center',
    marginBottom: 14,
  },
  containerScroll: {
    width: '90%',
    marginTop: 8,
  }
});
