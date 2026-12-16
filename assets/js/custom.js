const navbarMenu = document.getElementById("menu");
const burgerMenu = document.getElementById("burger");
const headerMenu = document.getElementById("header");

// Open Close Navbar Menu on Click Burger
if (burgerMenu && navbarMenu) {
   burgerMenu.addEventListener("click", () => {
      burgerMenu.classList.toggle("is-active");
      navbarMenu.classList.toggle("is-active");
   });
}

// Close Navbar Menu on Click Menu Links
document.querySelectorAll(".menu-link").forEach((link) => {
   link.addEventListener("click", () => {
      burgerMenu.classList.remove("is-active");
      navbarMenu.classList.remove("is-active");
   });
});

// Change Header Background on Scrolling
window.addEventListener("scroll", () => {
   if (this.scrollY >= 85) {
      headerMenu.classList.add("on-scroll");
   } else {
      headerMenu.classList.remove("on-scroll");
   }
});

// Fixed Navbar Menu on Window Resize
window.addEventListener("resize", () => {
   if (window.innerWidth > 768) {
      if (navbarMenu.classList.contains("is-active")) {
         navbarMenu.classList.remove("is-active");
      }
   }
});

jQuery("#product-carousel").owlCarousel({
   autoplay: true,
   rewind: false,
   margin: 35,
   loop: true,
   responsiveClass: true,
   autoHeight: true,
   autoplayTimeout: 7000,
   smartSpeed: 800,
   nav: true,
   navText: ['<img src="https://webtesting.co.in/IMC/assets/images/arrow_left.svg">','<img src="https://webtesting.co.in/IMC/assets/images/arrow_right.svg">'],
   responsive: {
     0: {
       items: 1
     },
     600: {
       items: 2
     },
     1024: {
       items: 3
     },
     1366: {
       items: 3
     }
   }
 });

//  FUNERARIOS SLIDER
jQuery("#funerarios-carousel").owlCarousel({
   autoplay: true,
   rewind: false,
   margin: 35,
   loop: true,
   responsiveClass: true,
   autoHeight: true,
   autoplayTimeout: 7000,
   smartSpeed: 800,
   nav: true,
   navText: ['<img src="https://webtesting.co.in/IMC/assets/images/arrow_left.svg">','<img src="https://webtesting.co.in/IMC/assets/images/arrow_right.svg">'],
   responsive: {
     0: {
       items: 1
     },
     600: {
       items: 2
     },
     1024: {
       items: 3
     },
     1366: {
       items: 3
     }
   }
 });

//  FUNEBRES MASCOTAS
jQuery("#funebres-carousel").owlCarousel({
   autoplay: true,
   rewind: false,
   margin: 35,
   loop: true,
   responsiveClass: true,
   autoHeight: true,
   autoplayTimeout: 7000,
   smartSpeed: 800,
   nav: true,
   navText: ['<img src="https://webtesting.co.in/IMC/assets/images/arrow_left.svg">','<img src="https://webtesting.co.in/IMC/assets/images/arrow_right.svg">'],
   responsive: {
     0: {
       items: 1
     },
     600: {
       items: 2
     },
     1024: {
       items: 3
     },
     1366: {
       items: 3
     }
   }
 });

//  HOSPITALARIOS
jQuery("#hospitalarios-carousel").owlCarousel({
   autoplay: true,
   rewind: false,
   margin: 35,
   loop: true,
   responsiveClass: true,
   autoHeight: true,
   autoplayTimeout: 7000,
   smartSpeed: 800,
   nav: true,
   navText: ['<img src="https://webtesting.co.in/IMC/assets/images/arrow_left.svg">','<img src="https://webtesting.co.in/IMC/assets/images/arrow_right.svg">'],
   responsive: {
     0: {
       items: 1
     },
     600: {
       items: 2
     },
     1024: {
       items: 3
     },
     1366: {
       items: 3
     }
   }
 });
 
 
 
// const imgs = document.querySelectorAll('.img-select a');
// const imgBtns = [...imgs];
// let imgId = 1;

// imgBtns.forEach((imgItem) => {
// imgItem.addEventListener('click', (event) => {
//     event.preventDefault();
//     imgId = imgItem.dataset.id;
//     slideImage();
// });
// });

// function slideImage(){
//     const displayWidth = document.querySelector('.img-showcase img:first-child').clientWidth;
//     document.querySelector('.img-showcase').style.transform = `translateX(${- (imgId - 1) * displayWidth}px)`;
// }

// window.addEventListener('resize', slideImage);

var slider = jQuery("#prod_slider");
var thumb = jQuery("#thumbs");
var slidesPerPage = 4; //globaly define number of elements per page
var syncedSecondary = true;

slider.owlCarousel({
    items: 1,
    slideSpeed: 2000,
    nav: true,
    navText: ['<svg width="18px" height="18px" viewBox="0 0 11 20"><path style="fill:none;stroke-width: 3px;stroke: #000;" d="M9.554,1.001l-8.607,8.607l8.607,8.606"/></svg>', 
    '<svg width="25px" height="25px" viewBox="0 0 11 20" version="1.1"><path style="fill:none;stroke-width: 3px;stroke: #000;" d="M1.054,18.214l8.606,-8.606l-8.606,-8.607"/></svg>'],
    autoplay: false, 
    dots: false,
    loop: true,
    responsiveRefreshRate: 200
}).on('changed.owl.carousel', syncPosition);

thumb
    .on('initialized.owl.carousel', function() {
        thumb.find(".owl-item").eq(0).addClass("current");
        thumb.find(".owl-item .thumb").eq(0).addClass("active");
    })

    .owlCarousel({
        items: slidesPerPage,
        dots: false,
        navText: ['<svg width="18px" height="18px" viewBox="0 0 11 20"><path style="fill:none;stroke-width: 3px;stroke: #000;" d="M9.554,1.001l-8.607,8.607l8.607,8.606"/></svg>', 
        '<svg width="25px" height="25px" viewBox="0 0 11 20" version="1.1"><path style="fill:none;stroke-width: 3px;stroke: #000;" d="M1.054,18.214l8.606,-8.606l-8.606,-8.607"/></svg>'],
        nav: false,
        item: 4,
        margin: 10,
        smartSpeed: 200,
        slideSpeed: 500,
        slideBy: slidesPerPage, 
        mouseDrag: true,
        responsiveRefreshRate: 100
    })
      
    function syncPosition(el) 
    {
        var count = el.item.count - 1;
        var current = Math.round(el.item.index - (el.item.count / 2) - .5);
        if (current < 0) {
            current = count;
        }
        if (current > count) {
            current = 0;
        }
        thumb
            .find(".owl-item")
            .removeClass("current")
            .eq(current)
            .addClass("current")
        ;
        thumb.find(".owl-item .thumb").removeClass("active");
        thumb.find(".owl-item .thumb").eq(current).addClass("active");

        var onscreen = thumb.find('.owl-item.active').length - 1;
        var start = thumb.find('.owl-item.active').first().index();
        var end = thumb.find('.owl-item.active').last().index();

        if (current > end) {
                thumb.data('owl.carousel').to(current, 100, true);
        }
        if (current < start) {
            thumb.data('owl.carousel').to(current - onscreen, 100, true);
        }
    }

    thumb.on("click", ".owl-item", function(e) {          
        e.preventDefault();
        var number = jQuery(this).index();
        slider.data('owl.carousel').to(number, 300, true);
   }) 
;

