import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as CryptoJS from 'crypto-js';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class TranzilaAuthorizationService {
  constructor(private readonly httpService: HttpService) {}

  private makeNonce(length: number): string {
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(
        Math.floor(Math.random() * characters.length),
      );
    }
    return result;
  }

  async create() {
    const time = Math.round(Date.now() / 1000);
    const nonce = this.makeNonce(80);

    const publicKey = process.env.TRANZILA_PUBLIC_KEY; // app public key
    const privateKey = process.env.TRANZILA_PRIVATE_KEY; // app private key

  if (!publicKey || !privateKey) {
      throw new Error('Missing Tranzila API keys');
    }

    const hash = CryptoJS.HmacSHA256(
      publicKey,
      privateKey + time + nonce,
    ).toString(CryptoJS.enc.Hex);

    const headers = {
      'X-tranzila-api-app-key': publicKey,
      'X-tranzila-api-request-time': time,
      'X-tranzila-api-nonce': nonce,
      'X-tranzila-api-access-token': hash,
    };

    const data = {
      amount: 10,
      currency: 'ILS',
      description: 'Test payment',
    };

    try {
      const response$ = this.httpService.post(
        'https://api.tranzila.com/v1/pr/create', // החלף ל־endpoint האמיתי
        data,
        { headers },
      );

      const response = await lastValueFrom(response$);
      return response.data;
    } catch (error) {
      console.error(
        'Tranzila request failed:',
        // error.response?.data || error.message,
      );
      throw error;
    }
  }

  async createHandshake(sum: number) {
    const observableData = await this.httpService.get(
      'https://api.tranzila.com/v1/handshake/create',
      {
        params: {
          supplier: process.env.TRANZILA_TERMINAL || 'jira',
          sum,
          TranzilaPW: process.env.TRANZILA_PWD_KEY || '3&!k4XF6h74CT,P',
        },
      },
    );

    const { data } = await lastValueFrom(observableData);

    if (!data?.thtk) {
      throw new Error('Handshake failed');
    }

    return data.thtk;
  }

  async createIframePayload(sum: number) {
    const thtk = await this.createHandshake(sum);

    return {
      iframeUrl: `https://directng.tranzila.com/${process.env.TRANZILA_TERMINAL}/iframenew.php`,
      fields: {
        thtk,
        sum,
        currency: 1,
        tranmode: 'A',
        contact: 'John Doe',
        company: 'Test Company',
        email: 'test@gmail.com',
        country: 'Israel',
        city: 'Tel Aviv',
        address: '123 Main St',
        zip: '123456',
        lang: 'il',
        success_url_address: `${process.env.BASE_URL}/success`,
        fail_url_address: `${process.env.BASE_URL}/fail`,
        notify_url_address: `${process.env.BASE_URL}/notify`,
      },
    };
  }

  async notify() {
    console.log('Notification received');

    return 'Notification received';
  }

  findAll() {
    return `This action returns all tranzilaAuthorization`;
  }

  findOne(id: number) {
    return `This action returns a #${id} tranzilaAuthorization`;
  }

  update(id: number) {
    return `This action updates a #${id} tranzilaAuthorization`;
  }

  remove(id: number) {
    return `This action removes a #${id} tranzilaAuthorization`;
  }
}
