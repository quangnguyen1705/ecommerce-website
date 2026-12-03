import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {

constructor(private router: Router) { }

  ngOnInit() {
  }

  doSearch(value: string) {
    // Use router segments to safely encode the search keyword.
    const keyword = value.trim();
    this.router.navigate(keyword ? ['/search', keyword] : ['/products']);
  }

}
