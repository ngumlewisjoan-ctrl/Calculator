from datetime import date
from django.shortcuts import render

def home(request):
    context = {
        'app_name':'simple calculator',
        'today': date.today(),
    }
    return render(request, 'calculator/index.html', context)
    