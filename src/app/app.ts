import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menu } from './menu/menu';
import { Header } from './header/header';

@Component({
  imports: [RouterOutlet, Menu, Header],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('myNote');
  login(){
    alert('Welcome');
  }
  isRed = false;
  change(){
    this.isRed = !this.isRed;
  }
  loggedIn = false;
}

