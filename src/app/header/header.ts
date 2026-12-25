import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.css',
  template:  '<h1>{{ title }}</h1>'
})
export class Header {
  title = 'My Notes';
}
